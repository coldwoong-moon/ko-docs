<!-- 원문: https://docs.python.org/3.15/tutorial/appendix.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 16. 부록

## 16.1. 대화형 모드

대화형 [REPL](../glossary.md#term-REPL)에는 두 가지 변형이 있습니다. 고전적인 기본 인터프리터는 최소한의 줄 제어 기능과 함께 모든 플랫폼에서 지원됩니다.

파이썬 3.13부터, 새로운 대화형 셸이 기본으로 사용됩니다. 이 셸은 색상, 여러 줄 편집, 히스토리 탐색 및 붙여넣기 모드를 지원합니다. 색상을 비활성화하려면, 자세한 내용은 [색상 제어하기](../using/cmdline.md#using-on-controlling-color)를 참조하세요. 기능 키는 몇 가지 추가 기능을 제공합니다. `F1`은 대화형 도움말 브라우저 [`pydoc`](../library/pydoc.md#module-pydoc "pydoc: Documentation generator and online help system.")으로 진입합니다. `F2`를 사용하면 출력이나 [>>>](../glossary.md#term-0)와 […](../glossary.md#term-...) 프롬프트 없이 명령 줄 히스토리를 탐색할 수 있습니다. `F3`은 더 큰 코드 블록을 쉽게 붙여넣을 수 있게 하는 “붙여넣기 모드”로 진입합니다. 일반 프롬프트로 돌아가려면 `F3`을 누르세요.

새 대화형 셸을 사용할 때는, `exit` 또는 `quit`를 입력하여 셸을 종료하세요. 이 명령 뒤에 호출 괄호를 추가할 필요가 없습니다.

새 대화형 셸을 원하지 않으면, [`PYTHON_BASIC_REPL`](../using/cmdline.md#envvar-PYTHON_BASIC_REPL) 환경 변수를 통해 비활성화할 수 있습니다.

### 16.1.1. 에러 처리

에러가 발생하면 인터프리터는 에러 메시지와 스택 트레이스를 인쇄합니다. 대화형 모드에서는 기본 프롬프트로 돌아갑니다; 파일로부터 입력이 왔을 때는, 스택 트레이스를 인쇄한 후 0이 아닌 종료 상태로 종료합니다. ([`try`](../reference/compound_stmts.md#try) 문에서 [`except`](../reference/compound_stmts.md#except) 절에 의해 처리되는 예외는 이 문맥에서 에러가 아닙니다.) 일부 에러는 무조건 치명적이며 0이 아닌 종료 상태의 종료를 유발합니다; 이것은 내부 불일치와 메모리 부족으로 인한 경우에 적용됩니다. 모든 에러 메시지는 표준 에러 스트림에 기록됩니다. 실행된 명령의 정상 출력은 표준 출력에 기록됩니다.

기본 또는 보조 프롬프트에 인터럽트 문자 (일반적으로 `Control`-`C` 또는 `Delete`)를 입력하면 입력을 취소하고 기본 프롬프트로 돌아갑니다. [[1]](#id2) 명령어가 실행되는 동안 인터럽트를 입력하면 [`try`](../reference/compound_stmts.md#try) 문에 의해 처리될 수 있는 [`KeyboardInterrupt`](../builtins/exceptions.md#KeyboardInterrupt "KeyboardInterrupt") 예외가 발생합니다.

### 16.1.2. 실행 가능한 파이썬 스크립트

BSD 스타일의 유닉스 시스템에서 파이썬 스크립트는 셸 스크립트처럼 직접 실행할 수 있게 만들 수 있습니다. 다음과 같은 줄

```python
#!/usr/bin/env python3
```

(인터프리터가 사용자의 `PATH` 에 있다고 가정할 때)을 스크립트의 시작 부분에 넣고 파일에 실행 가능 모드를 줍니다. `#!` 는 반드시 파일의 처음 두 문자여야 합니다. 일부 플랫폼에서는 이 첫 번째 줄이 유닉스 스타일의 줄 종료 (`'\n'`)로 끝나야 하며, 윈도우 줄 종료(`'\r\n'`)는 허락되지 않습니다. 파이썬에서 해시, 또는 파운드, 문자 `'#'` 는 주석을 시작하는 데 사용됩니다.

스크립트는 **chmod** 명령을 사용하여 실행 가능한 모드, 또는 권한, 을 부여받을 수 있습니다.

```shell-session
$ chmod +x myscript.py
```

윈도우 시스템에서는 “실행 가능 모드”라는 개념이 없습니다. 파이썬 설치 프로그램은 `.py` 파일을 `python.exe`와 자동으로 연결하여, 파이썬 파일을 이중 클릭하면 스크립트로 실행합니다. 확장자는 `.pyw` 일 수도 있습니다. 이 경우, 일반적으로 나타나는 콘솔 창은 표시되지 않습니다.

### 16.1.3. 대화형 시작 파일

파이썬을 대화형으로 사용할 때, 종종 인터프리터가 시작될 때마다 실행되는 표준 명령들이 있으면 편리합니다. [`PYTHONSTARTUP`](../using/cmdline.md#envvar-PYTHONSTARTUP) 환경 변수를 시작 명령이 들어있는 파일 이름으로 설정하면 됩니다. 이것은 유닉스 셸의 `.profile` 기능과 유사합니다.

이 파일은 대화형 세션에서만 읽히며, 파이썬이 스크립트에서 명령을 읽을 때나, `/dev/tty` 가 명령의 명시적 소스인 경우(대화형 세션처럼 동작한다)에는 읽지 않습니다. 대화형 명령이 실행되는 같은 이름 공간에서 실행되므로, 이 파일에서 정의하거나 임포트하는 객체들을 대화형 세션에서 정규화하지 않은 이름으로 사용할 수 있습니다. 이 파일에서 `sys.ps1` 및 `sys.ps2` 프롬프트를 변경할 수도 있습니다.

현재 디렉터리에서 추가 시작 파일을 읽으려면, 전역 시작 파일에서 `if os.path.isfile('.pythonrc.py'): exec(open('.pythonrc.py').read())` 와 같은 코드를 사용해서 프로그램할 수 있습니다. 스크립트에서 시작 파일을 사용하려면 스크립트에서 명시적으로 수행해야 합니다:

```python
import os
filename = os.environ.get('PYTHONSTARTUP')
if filename and os.path.isfile(filename):
    with open(filename) as fobj:
        startup_file = fobj.read()
    exec(startup_file)
```

### 16.1.4. 커스터마이제이션 모듈

파이썬은 커스터마이즈할 수 있는 두 가지 훅을 제공합니다: sitecustomize 와 usercustomize. 어떻게 작동하는지 보려면, 먼저 여러분의 사용자 site-packages 디렉터리의 위치를 찾아야 합니다. 파이썬을 시작하고 다음 코드를 실행합니다:

```python
>>> import site
>>> site.getusersitepackages()
'/home/user/.local/lib/python3.x/site-packages'
```

이제 그 디렉터리에 `usercustomize.py` 라는 이름의 파일을 만들고 원하는 것들을 넣을 수 있습니다. 자동 임포트를 비활성화하는 [`-s`](../using/cmdline.md#cmdoption-s) 옵션으로 시작하지 않는 한, 이 파일은 모든 파이썬 실행에 영향을 줍니다.

sitecustomize 는 같은 방식으로 작동하지만, 일반적으로 전역 site-packages 디렉터리에 컴퓨터 관리자가 만들고, usercustomize 전에 임포트됩니다. 자세한 내용은 [`site`](../library/site.md#module-site "site: Module responsible for site-specific configuration.") 모듈의 설명서를 보세요.

각주

[[1](#id1)]

GNU Readline 패키지에 있는 문제가 이것을 방해할 수 있습니다.
