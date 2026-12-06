"""assets/app.js 만들기 (2026-12-06 대개편 — app.js를 기능별 파일로 쪼갬)

진짜 코드는 _src/app/NN-이름.js (번호 순서대로 이어 붙이면 예전 app.js 한 덩어리 그대로).
이 스크립트가 이어 붙여 → 문법 검사(node --check) → 압축(esbuild) → assets/app.js 로 씀.
bump_ver.py 가 맨 먼저 이걸 부르므로 평소엔 따로 돌릴 필요 없음.

  python3 _tools/build_app.py          # 만들기
  python3 _tools/build_app.py --plain  # 압축 없이(오류 줄 번호 찾을 때)
  python3 _tools/build_app.py --force  # assets/app.js를 직접 고친 걸 무시하고 덮어쓰기(먼저 장동욱 확인)

assets/app.js는 만들어진 파일 → 직접 고치지 말 것. 직접 고쳐져 있으면 덮어쓰지 않고 멈춤.
"""
import glob, hashlib, os, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.abspath(__file__)) + "/.."
os.chdir(ROOT)
SRC, OUT, STAMP = "_src/app", "assets/app.js", "_src/app/.built"
HEAD = b"/* JANG KAREDO PT\xeb\x85\xb8\xed\x8a\xb8 \xe2\x80\x94 \xeb\xa7\x8c\xeb\x93\xa4\xec\x96\xb4\xec\xa7\x84 \xed\x8c\x8c\xec\x9d\xbc(\xec\xa7\x81\xec\xa0\x91 \xea\xb3\xa0\xec\xb9\x98\xec\xa7\x80 \xeb\xa7\x90 \xea\xb2\x83). \xec\xbd\x94\xeb\x93\x9c\xeb\x8a\x94 _src/app/*.js \xe2\x86\x92 python3 _tools/build_app.py */\n"


def sha(b):
    return hashlib.sha256(b).hexdigest()


def esbuild():
    p = shutil.which("esbuild")
    if p:
        return p
    subprocess.run(["npm", "i", "-g", "esbuild"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    g = os.path.expanduser("~/.npm-global/bin/esbuild")
    return shutil.which("esbuild") or (g if os.path.exists(g) else None)


def main():
    plain, force = "--plain" in sys.argv, "--force" in sys.argv
    # 1) assets/app.js를 누가 직접 고쳤는지 확인
    if os.path.exists(OUT) and os.path.exists(STAMP) and not force:
        if sha(open(OUT, "rb").read()) != open(STAMP).read().strip():
            sys.exit("멈춤: assets/app.js가 직접 고쳐져 있어요. 그 변경을 _src/app/ 쪽에 옮긴 뒤 다시 돌리거나, "
                     "버려도 되면(장동욱 확인 후) --force 로 덮어쓰기.")
    parts = sorted(glob.glob(SRC + "/[0-9][0-9]-*.js"))
    if not parts:
        sys.exit("_src/app/ 에 파일이 없어요")
    src = b"".join(open(p, "rb").read() for p in parts)
    with tempfile.NamedTemporaryFile(suffix=".js", delete=False) as t:
        t.write(src)
        tmp = t.name
    r = subprocess.run(["node", "--check", tmp], capture_output=True, text=True)
    if r.returncode:
        # 이어 붙인 줄 번호 → 어느 파일 몇째 줄인지
        msg = r.stderr
        import re
        m = re.search(r":(\d+)", msg)
        if m:
            n = int(m.group(1))
            for p in parts:
                c = open(p, "rb").read().count(b"\n")
                if n <= c:
                    msg = "%s %d번째 줄\n%s" % (p, n, msg)
                    break
                n -= c
        os.unlink(tmp)
        sys.exit("문법 오류 — 안 만듦:\n" + msg)
    if plain:
        out = src
    else:
        eb = esbuild()
        if not eb:
            print("esbuild가 없어 압축 없이 만듦")
            out = src
        else:
            r = subprocess.run([eb, tmp, "--minify", "--charset=utf8", "--target=safari12", "--log-level=error"], capture_output=True)
            if r.returncode:
                os.unlink(tmp)
                sys.exit("압축 실패:\n" + r.stderr.decode())
            out = r.stdout
    os.unlink(tmp)
    out = HEAD + out
    open(OUT, "wb").write(out)
    open(STAMP, "w").write(sha(out))
    print("assets/app.js %s %d바이트 (원본 %d · 파일 %d개)" % ("압축 안 함" if out[len(HEAD):] == src else "압축", len(out), len(src), len(parts)))


if __name__ == "__main__":
    main()
