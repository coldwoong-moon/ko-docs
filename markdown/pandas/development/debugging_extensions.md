<!-- 원문: https://pandas.pydata.org/docs/development/debugging_extensions.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# C 확장 디버깅하기

pandas는 성능을 최적화하기 위해 Cython과 C/C++ [확장 모듈](https://docs.python.org/3/extending/extending.html)을 사용합니다. 안타깝게도 표준 Python 디버거로는 이 확장 안으로 들어갈 수 없습니다. Cython 확장은 [Cython 디버거](https://docs.cython.org/en/latest/src/userguide/debugging.html)로, C/C++ 확장은 플랫폼의 컴파일러와 함께 제공되는 도구로 디버깅할 수 있습니다.

C/C++ 경험이 적거나 없는 Python 개발자에게는 벅찬 작업처럼 보일 수 있습니다. 핵심 개발자 Will Ayd는 표준 Python 디버거에서 이런 다른 도구로 넘어가도록 안내하는 3부작 블로그 시리즈를 썼습니다.

1. [Fundamental Python Debugging Part 1 - Python](https://willayd.com/fundamental-python-debugging-part-1-python.html)
2. [Fundamental Python Debugging Part 2 - Python Extensions](https://willayd.com/fundamental-python-debugging-part-2-python-extensions.html)
3. [Fundamental Python Debugging Part 3 - Cython Extensions](https://willayd.com/fundamental-python-debugging-part-3-cython-extensions.html)

## 로컬에서 디버깅하기

기본적으로 pandas를 소스에서 빌드하면 릴리스 빌드가 생성됩니다. 개발 빌드를 생성하려면 다음을 입력하세요:

```python
pip install -ve . --no-build-isolation -Cbuilddir="debug" -Csetup-args="-Dbuildtype=debug"
```

참고

conda 환경은 릴리스 생성에 맞춘 플래그로 CFLAGS/CPPFLAGS를 갱신하므로 개발 환경에서의 사용에 방해가 될 수 있습니다. conda를 사용한다면 `export CFLAGS=`와 `export CPPFLAGS=`로 이 환경 변수를 해제해야 합니다.

`builddir="debug"`를 지정하면 모든 대상이 빌드되어 프로젝트 루트 기준의 debug 디렉터리에 놓입니다. 이렇게 하면 디버그 산출물과 릴리스 산출물을 분리하는 데 도움이 됩니다. 물론 다른 디렉터리 이름을 고르거나, 빌드 종류를 분리할 필요가 없다면 아예 생략할 수 있습니다.

## cygdb로 Cython 디버깅하기

Cython 확장을 디버깅할 때는 `cygdb`를 권장합니다. `cygdb` 디버거는 Cython과 함께 미리 설치되므로, 개발 환경에 Cython이 설치되어 있다면 이미 사용할 수 있어야 합니다.

(위와 같이) 디버그 기호와 함께 pandas를 빌드한 뒤, 빌드 폴더로 이동해 디버거를 시작하면 cygdb를 사용할 수 있습니다.

```sh
cd debug
cygdb
```

디버거 안에서는 [cygdb 명령](https://docs.cython.org/en/latest/src/userguide/debugging.html#using-the-debugger)으로 cython 확장을 탐색할 수 있습니다.

## 편집기 지원

meson 빌드 시스템은 [컴파일 데이터베이스](https://clang.llvm.org/docs/JSONCompilationDatabase.html)를 자동으로 생성해 빌드 디렉터리에 둡니다. 많은 언어 서버와 IDE가 이 정보를 사용해 입력하는 동안 코드 완성, 정의로 이동, 오류 검사를 지원할 수 있습니다.

각 언어 서버나 IDE가 컴파일 데이터베이스를 찾는 방식은 다를 수 있습니다. 확실하지 않으면 프로젝트 루트에 빌드 디렉터리의 컴파일 데이터베이스를 가리키는 심볼릭 링크를 만드는 것이 좋을 수 있습니다. 디렉터리 이름으로 *debug*를 사용했다고 가정하면 다음을 실행할 수 있습니다:

```python
ln -s debug/compile_commands.json .
```
