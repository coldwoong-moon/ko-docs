<!-- 원문: https://docs.astral.sh/uv/concepts/resolution/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 해결

해결(resolution)은 요구 사항 목록을 받아 그 요구 사항을 충족하는 패키지 버전 목록으로 변환하는 과정입니다. 해결하려면
호환되는 패키지 버전을 재귀적으로 검색하여, 요청된 요구 사항이 충족되고 요청된 패키지들의 요구 사항이 서로 호환되도록
해야 합니다.

## 의존성

대부분의 프로젝트와 패키지에는 의존성이 있습니다. 의존성은 현재 패키지가 작동하는 데 필요한 다른 패키지입니다. 패키지는
의존성을 대략 패키지 이름과 허용되는 버전의 조합인 _요구 사항_ 으로 정의합니다. 현재 프로젝트가 정의한 의존성을 _직접
의존성_ 이라고 합니다. 현재 프로젝트의 각 의존성이 추가하는 의존성을 _간접 의존성_ 또는 _전이 의존성_ 이라고 합니다.

!!! note

    의존성에 대한 자세한 내용은 Python Packaging 문서의
    [의존성 지정자 페이지](https://packaging.python.org/en/latest/specifications/dependency-specifiers/)를 참조하세요.

## 기본 예제

해결 과정을 설명하기 위해 다음 의존성을 살펴보겠습니다:

- 프로젝트는 `foo`와 `bar`에 의존합니다.
- `foo`에는 1.0.0이라는 한 가지 버전이 있습니다:
    - `foo 1.0.0`은 `lib>=1.0.0`에 의존합니다.
- `bar`에는 1.0.0이라는 한 가지 버전이 있습니다:
    - `bar 1.0.0`은 `lib>=2.0.0`에 의존합니다.
- `lib`에는 1.0.0과 2.0.0이라는 두 가지 버전이 있습니다. 두 버전 모두 의존성이 없습니다.

이 예제에서 리졸버는 프로젝트의 요구 사항을 만족하는 패키지 버전 집합을 찾아야 합니다. `foo`와 `bar`에는 버전이
하나씩만 있으므로 그 버전이 사용됩니다. 해결에는 전이 의존성도 포함되어야 하므로 `lib`의 버전을 선택해야 합니다.
`foo 1.0.0`은 사용 가능한 모든 `lib` 버전을 허용하지만, `bar 1.0.0`은 `lib>=2.0.0`을 요구하므로 `lib 2.0.0`을
사용해야 합니다.

어떤 해결에는 유효한 해가 둘 이상 있을 수 있습니다. 다음 의존성을 살펴보겠습니다:

- 프로젝트는 `foo`와 `bar`에 의존합니다.
- `foo`에는 1.0.0과 2.0.0이라는 두 가지 버전이 있습니다:
    - `foo 1.0.0`에는 의존성이 없습니다.
    - `foo 2.0.0`은 `lib==2.0.0`에 의존합니다.
- `bar`에는 1.0.0과 2.0.0이라는 두 가지 버전이 있습니다:
    - `bar 1.0.0`에는 의존성이 없습니다.
    - `bar 2.0.0`은 `lib==1.0.0`에 의존합니다
- `lib`에는 1.0.0과 2.0.0이라는 두 가지 버전이 있습니다. 두 버전 모두 의존성이 없습니다.

이 예제에서는 `foo`와 `bar` 모두 어떤 버전을 선택해야 하지만, 어떤 버전을 선택할지 결정하려면 `foo`와 `bar`의 각 버전의
의존성을 고려해야 합니다. `foo 2.0.0`과 `bar 2.0.0`은 필요한 `lib` 버전이 충돌하므로 함께 설치할 수 없습니다. 따라서
리졸버는 `foo 1.0.0`(과 `bar 2.0.0`) 또는 `bar 1.0.0`(과 `foo 2.0.0`)을 선택해야 합니다. 둘 다 유효한 해이며, 해결
알고리즘에 따라 어느 쪽 결과든 나올 수 있습니다.

## 플랫폼 마커

마커를 사용하면 의존성을 언제 사용해야 하는지 나타내는 표현식을 요구 사항에 붙일 수 있습니다. 예를 들어
`bar ; python_version < "3.9"`는 Python 3.8 이하에만 `bar`를 설치해야 함을 나타냅니다.

마커는 현재 환경이나 플랫폼에 따라 패키지의 의존성을 조정하는 데 사용됩니다. 예를 들어 운영 체제, CPU 아키텍처, Python
버전, Python 구현 등에 따라 의존성을 수정하는 데 마커를 사용할 수 있습니다.

!!! note

    마커에 대한 자세한 내용은 Python Packaging 문서의
    [환경 마커](https://packaging.python.org/en/latest/specifications/dependency-specifiers/#environment-markers)
    섹션을 참조하세요.

마커의 값에 따라 필요한 의존성이 바뀌므로 마커는 해결에서 중요합니다. 일반적으로 Python 패키지 리졸버는 _현재_ 플랫폼의
마커를 사용하여 어떤 의존성을 사용할지 결정합니다. 패키지가 현재 플랫폼에 _설치되는_ 경우가 많기 때문입니다. 하지만
의존성을 _고정할_ 때는 이것이 문제가 됩니다. lockfile이 그것을 만든 플랫폼과 같은 플랫폼을 사용하는 개발자에게만
작동하기 때문입니다. 이 문제를 해결하기 위해 플랫폼에 독립적인, 즉 "범용(universal)" 리졸버가 존재합니다.

uv는 [플랫폼별](#platform-specific-resolution) 해결과 [범용](#universal-resolution) 해결을 모두 지원합니다.

## 플랫폼별 해결

기본적으로 uv의 pip 인터페이스, 즉 [`uv pip compile`](../pip/compile.md)은 `pip-tools`처럼 플랫폼별 해결을
만듭니다. uv의 프로젝트 인터페이스에서는 플랫폼별 해결을 사용할 수 없습니다.

uv는 `--python-platform`과 `--python-version` 옵션으로 다른 특정 플랫폼과 Python 버전에 대해 해결하는 것도
지원합니다. 예를 들어 macOS에서 Python 3.12를 사용하고 있다면,
`uv pip compile --python-platform linux --python-version 3.10 requirements.in`을 사용하여 대신 Linux의
Python 3.10에 대한 해결을 만들 수 있습니다. 범용 해결과 달리, 플랫폼별 해결에서 제공된 `--python-version`은 하한이
아니라 사용할 정확한 Python 버전입니다.

!!! note

    Python의 환경 마커는 간단한 `--python-platform` 인자로 표현할 수 있는 것보다 현재 머신에 대한 훨씬 더 많은 정보를
    노출합니다. 예를 들어 macOS의 `platform_version` 마커에는 커널이 빌드된 시각이 포함되며, 이론적으로 이를 패키지 요구
    사항에 인코딩할 수 있습니다. uv의 리졸버는 대상 `--python-platform`에서 실행되는 모든 머신과 호환되는 해결을 생성하기
    위해 최선을 다합니다. 이는 대부분의 사용 사례에 충분하지만, 복잡한 패키지와 플랫폼 조합에서는 정확도가 떨어질 수
    있습니다.

## 범용 해결

uv의 lockfile(`uv.lock`)은 범용 해결로 만들어지며 여러 플랫폼에서 이식할 수 있습니다. 이렇게 하면 운영 체제, 아키텍처,
Python 버전과 관계없이 프로젝트에서 작업하는 모든 사람을 위해 의존성이 고정됩니다. uv lockfile은 `uv lock`,
`uv sync`, `uv add` 같은 [프로젝트](projects/index.md) 명령으로 만들어지고 수정됩니다.

범용 해결은 uv의 pip 인터페이스, 즉 [`uv pip compile`](../pip/compile.md)에서도 `--universal` 플래그로 사용할 수
있습니다. 결과로 만들어지는 요구 사항 파일에는 각 의존성이 어떤 플랫폼과 관련이 있는지 나타내는 마커가 포함됩니다.

범용 해결에서는 플랫폼마다 다른 버전이 필요하면 같은 패키지가 서로 다른 버전이나 URL로 여러 번 나열될 수 있습니다.
어떤 버전이 사용될지는 마커가 결정합니다. 모든 마커의 요구 사항을 고려해야 하므로, 범용 해결은 플랫폼별 해결보다 제약이
더 많은 경우가 많습니다.

범용 해결에서 필요한 모든 패키지는 `pyproject.toml`에 선언된 `requires-python` 범위 _전체_ 와 호환되어야 합니다. 예를
들어 프로젝트의 `requires-python`이 `>=3.8`일 때 주어진 의존성의 모든 버전이 Python 3.9 이상을 요구하면 해결이
실패합니다. 프로젝트가 지원하는 범위의 하한인 Python 3.8 등에서 사용할 수 있는 버전이 그 의존성에 없기 때문입니다. 다시
말해 프로젝트의 `requires-python`은 모든 의존성의 `requires-python`의 부분 집합이어야 합니다.

주어진 의존성의 호환되는 버전을 선택할 때, uv는 ([기본적으로](#multi-version-resolution)) 지원되는 각 Python 버전에
대해 호환되는 최신 버전을 선택하려고 시도합니다. 예를 들어 프로젝트의 `requires-python`이 `>=3.8`이고, 의존성의 최신
버전은 Python 3.9 이상을 요구하지만 그 이전의 모든 버전은 Python 3.8을 지원한다면, 리졸버는 Python 3.9 이상을 실행하는
사용자에게는 최신 버전을, Python 3.8을 실행하는 사용자에게는 이전 버전을 선택합니다.

의존성의 `requires-python` 범위를 평가할 때 uv는 하한만 고려하고 상한은 완전히 무시합니다. 예를 들어 `>=3.8, <4`는
`>=3.8`로 취급됩니다. `requires-python`의 상한을 따르면, 예를 들어 리졸버가 상한을 생략한 첫 번째 게시 버전까지
되돌아가므로 형식적으로는 올바르지만 실질적으로는 잘못된 해결이 되는 경우가
많습니다([`Requires-Python` 상한](https://discuss.python.org/t/requires-python-upper-limits/12663) 참조).

## 제한된 해결 환경

기본적으로 범용 리졸버는 모든 플랫폼과 Python 버전에 대해 해결하려고 시도합니다.

프로젝트가 제한된 플랫폼이나 Python 버전만 지원한다면,
[PEP 508 환경 마커](https://packaging.python.org/en/latest/specifications/dependency-specifiers/#environment-markers)
목록을 받는 `environments` 설정으로 해결할 플랫폼의 집합을 제한할 수 있습니다. 다시 말해 `environments` 설정을
사용하여 지원되는 플랫폼의 집합을 _줄일_ 수 있습니다.

예를 들어 lockfile을 macOS와 Linux로 제한하고 Windows에 대해서는 해결하지 않으려면 다음과 같이 합니다:

```toml title="pyproject.toml"
[tool.uv]
environments = [
    "sys_platform == 'darwin'",
    "sys_platform == 'linux'",
]
```

또는 다른 Python 구현에 대해서는 해결하지 않으려면 다음과 같이 합니다:

```toml title="pyproject.toml"
[tool.uv]
environments = [
    "implementation_name == 'cpython'"
]
```

`environments` 설정의 항목은 서로소여야 합니다(즉, 겹치지 않아야 합니다). 예를 들어 `sys_platform == 'darwin'`과
`sys_platform == 'linux'`는 서로소이지만, `sys_platform == 'darwin'`과 `python_version >= '3.9'`는 동시에 참일 수
있으므로 서로소가 아닙니다.

## 필수 환경

Python 생태계에서 패키지는 소스 배포판, 빌드된 배포판(wheel), 또는 둘 다로 게시될 수 있습니다. 하지만 패키지를
설치하려면 빌드된 배포판이 필요합니다. 패키지에 빌드된 배포판이 없거나 현재 플랫폼이나 Python 버전용 배포판이 없으면
(빌드된 배포판은 플랫폼별인 경우가 많음), uv는 소스에서 패키지를 빌드한 다음 결과로 만들어진 빌드된 배포판을
설치하려고 시도합니다.

(PyTorch 같은) 일부 패키지는 빌드된 배포판을 게시하지만 소스 배포판은 생략합니다. 그러한 패키지는 빌드된 배포판을
사용할 수 있는 플랫폼에 _만_ 설치할 수 있습니다. 예를 들어 패키지가 Linux용 빌드된 배포판은 게시하지만 macOS나
Windows용은 게시하지 않는다면, 그 패키지는 Linux에 _만_ 설치할 수 있습니다.

소스 배포판이 없는 패키지는 범용 해결에 문제를 일으킵니다. 보통 패키지를 설치할 수 없는 플랫폼이나 Python 버전이 하나
이상 있기 때문입니다.

기본적으로 uv는 그러한 각 패키지에 대상 Python 버전과 호환되는 wheel이 하나 이상 포함될 것을 요구합니다.
`required-environments` 설정을 사용하면 결과로 만들어진 해결에 특정 플랫폼용 wheel이 포함되도록 하고, 그러한 wheel을
사용할 수 없으면 실패하게 할 수 있습니다. 이 설정은
[PEP 508 환경 마커](https://packaging.python.org/en/latest/specifications/dependency-specifiers/#environment-markers)
목록을 받습니다.

`environments` 설정은 uv가 의존성을 해결할 때 고려할 환경의 집합을 _제한하는_ 반면, `required-environments`는 uv가
의존성을 해결할 때 _반드시_ 지원해야 하는 플랫폼의 집합을 _확장합니다_.

예를 들어 `environments = ["sys_platform == 'darwin'"]`은 uv가 macOS에 대해서만 해결하도록(그리고 Linux와
Windows를 무시하도록) 제한합니다. 반면 `required-environments = ["sys_platform == 'darwin'"]`은 소스 배포판이 없는
모든 패키지에 대해, 설치 가능하려면 macOS용 wheel이 포함될 것을 _요구합니다_(그리고 그러한 wheel을 사용할 수 없으면
실패합니다).

실제로 `required-environments`는 최신이 아닌 플랫폼에 대한 명시적인 지원을 선언하는 데 유용할 수 있습니다. 이를 위해
해당 패키지의 최신 게시 버전보다 이전으로 되돌아가야 하는 경우가 많기 때문입니다. 예를 들어 빌드된 배포판만 있는 모든
패키지에 Intel macOS 지원이 포함되도록 보장하려면 다음과 같이 합니다:

```toml title="pyproject.toml"
[tool.uv]
required-environments = [
    "sys_platform == 'darwin' and platform_machine == 'x86_64'"
]
```

특정 macOS 릴리스를 요구하려면 `platform_release`에
[Darwin 커널 버전](<https://en.wikipedia.org/wiki/Darwin_(operating_system)#Darwin_20_onwards>)을
사용하세요. 예를 들어 macOS 15는 Darwin 24를 사용합니다:

```toml title="pyproject.toml"
[tool.uv]
required-environments = [
    "sys_platform == 'darwin' and platform_machine == 'arm64' and platform_release == '24.0.0'"
]
```

기준선에서의 지원을 요구하려면 `==`를 사용하세요. `>= '24.0.0'` 같은 범위는 더 새로운 릴리스만 지원하는 wheel로도
만족될 수 있습니다. 더 새로운 릴리스를 대상으로 하는 wheel도 lockfile에 여전히 유지됩니다.

### 최소 libc 버전

!!! note

    `minimum-libc-version`은 미리 보기 상태입니다. 경고를 비활성화하려면
    `--preview-features minimum-libc-version`이나 `preview-features = ["minimum-libc-version"]`을 사용하세요.

환경 마커에는 libc 구현이나 버전이 포함되지 않습니다. `minimum-libc-version` 설정은 `required-environments`에서
지원해야 하는 가장 오래된 libc 버전을 지정합니다.

예를 들어 x86-64와 ARM64 Linux에서 glibc 2.31 지원을 요구하려면 다음과 같이 합니다:

```toml title="pyproject.toml"
[tool.uv]
preview-features = ["minimum-libc-version"]
required-environments = [
    "sys_platform == 'linux' and platform_machine == 'x86_64'",
    "sys_platform == 'linux' and platform_machine == 'aarch64'",
]
minimum-libc-version = { glibc = "2.31" }
```

이 구성에서 `manylinux_2_17` wheel은 glibc 요구 사항을 만족하지만 `manylinux_2_34` wheel은 만족하지 않습니다. 둘 다
lockfile과 내보낸 해시에 유지되므로, 더 새로운 glibc 버전을 사용하는 머신은 더 새로운 wheel을 설치할 수 있습니다. musl
wheel도 유지되지만 glibc 요구 사항을 만족하지는 않습니다. libc 구현을 생략하면 제외된다는 뜻이 아니라 요구되지 않는다는
뜻입니다.

glibc와 musl 지원을 모두 요구하려면 각각에 버전을 설정하세요:

```toml
minimum-libc-version = { glibc = "2.31", musl = "1.2" }
```

구성된 각 libc 버전은 `required-environments`에서 지원되어야 합니다. 필수 환경에 호환되는 wheel이나 사용 가능한 소스
배포판이 없으면 uv는 패키지의 다른 버전을 시도합니다. `linux_x86_64` 같은 일반 Linux wheel은 libc를 제한하지 않으므로 두
구현을 모두 만족할 수 있습니다.

## 일반적인 마커 값

`environments`와 `required-environments` 설정은
[PEP 508 환경 마커](https://packaging.python.org/en/latest/specifications/dependency-specifiers/#environment-markers)를
받습니다. 이러한 마커의 값은 Python 런타임에서 파생됩니다(예:
[`sys.platform`](https://docs.python.org/3/library/sys.html#sys.platform),
[`platform.machine()`](https://docs.python.org/3/library/platform.html#platform.machine),
[`platform.system()`](https://docs.python.org/3/library/platform.html#platform.system),
[`os.name`](https://docs.python.org/3/library/os.html#os.name)).

빠르게 참조할 수 있도록 플랫폼별로 가장 일반적인 마커 값을 정리하면 다음과 같습니다:

| 마커                        | Linux       | macOS      | Windows     |
| --------------------------- | ----------- | ---------- | ----------- |
| `sys_platform`              | `'linux'`   | `'darwin'` | `'win32'`   |
| `platform_system`           | `'Linux'`   | `'Darwin'` | `'Windows'` |
| `platform_machine` (x86-64) | `'x86_64'`  | `'x86_64'` | `'AMD64'`   |
| `platform_machine` (ARM64)  | `'aarch64'` | `'arm64'`  | `'ARM64'`   |
| `os_name`                   | `'posix'`   | `'posix'`  | `'nt'`      |

!!! note

    Windows에서 `sys_platform`은 64비트 시스템에서도 항상 `'win32'`입니다.

다음을 실행하여 현재 플랫폼의 값을 확인할 수 있습니다:

```console
$ uvx python -c "import sysconfig; print(sysconfig.get_config_vars())"
```

## 의존성 우선순위

해결 출력 파일, 즉 uv lockfile(`uv.lock`)이나 요구 사항 출력 파일(`requirements.txt`)이 있으면 uv는 거기에 나열된
의존성 버전을 _우선합니다_. 마찬가지로 가상 환경에 패키지를 설치할 때 이미 설치된 버전이 있으면 그 버전을 우선합니다.
즉, 호환되지 않는 버전을 요청하거나 `--upgrade`로 명시적으로 업그레이드를 요청하지 않는 한 고정되거나 설치된 버전은
바뀌지 않습니다.

## 해결 전략

기본적으로 uv는 각 패키지의 최신 버전을 사용하려고 시도합니다. 예를 들어 `uv pip install "flask>=2.0.0"`은 최신
버전의 Flask(예: 3.0.0)를 설치합니다. `flask>=2.0.0`이 프로젝트의 의존성이라면 `flask` 3.0.0만 사용됩니다. 이는 예를
들어 테스트를 실행해도 프로젝트가 명시된 하한인 `flask` 2.0.0과 실제로 호환되는지 확인하지 못한다는 점에서
중요합니다.

`--resolution lowest`를 사용하면 uv는 직접 의존성과 간접(전이) 의존성 모두에 대해 가능한 가장 낮은 버전을 설치합니다.
또는 `--resolution lowest-direct`를 사용하면 모든 직접 의존성에는 호환되는 가장 낮은 버전을, 다른 모든 의존성에는
호환되는 최신 버전을 사용합니다. uv는 빌드 의존성에는 항상 최신 버전을 사용합니다.

예를 들어 다음과 같은 `requirements.in` 파일이 있을 때:

```requirements title="requirements.in"
flask>=2.0.0
```

`uv pip compile requirements.in -o requirements.txt`를 실행하면 다음과 같은 `requirements.txt` 파일이
만들어집니다:

```requirements title="requirements.txt"
# This file was autogenerated by uv via the following command:
#    uv pip compile requirements.in -o requirements.txt
blinker==1.7.0
    # via flask
click==8.1.7
    # via flask
flask==3.0.0
itsdangerous==2.1.2
    # via flask
jinja2==3.1.2
    # via flask
markupsafe==2.1.3
    # via
    #   jinja2
    #   werkzeug
werkzeug==3.0.1
    # via flask
```

하지만 `uv pip compile --resolution lowest requirements.in -o requirements.txt`를 실행하면 대신 다음과 같이
만들어집니다:

```requirements title="requirements.txt"
# This file was autogenerated by uv via the following command:
#    uv pip compile --resolution lowest requirements.in -o requirements.txt
click==7.1.2
    # via flask
flask==2.0.0
itsdangerous==2.0.0
    # via flask
jinja2==3.0.0
    # via flask
markupsafe==2.0.0
    # via jinja2
werkzeug==2.0.0
    # via flask
```

라이브러리를 게시할 때는 선언된 하한과의 호환성을 보장하기 위해, 지속적 통합에서 `--resolution lowest`나
`--resolution lowest-direct`로 테스트를 별도로 실행하는 것을 권장합니다.

## 사전 릴리스 처리

기본적으로(`if-necessary`) uv는 사전 릴리스보다 안정 버전을 우선하며, 활성 제약 조건을 만족하는 모든 안정 후보가 해결
중에 거부된 경우에만 사전 릴리스로 대체합니다.

안정 후보를 먼저 우선하지 않고 모든 패키지에 대해 사전 릴리스를 고려하려면 `--prerelease allow`를, 완전히 제외하려면
`--prerelease disallow`를 사용하세요.

특정 패키지에 대해 전역 사전 릴리스 전략을 재정의하려면 `--prerelease-package foo=allow`를 사용하세요. 패키지별 전략은
`[tool.uv]`에서도 구성할 수 있습니다:

```toml
[tool.uv]
prerelease = "disallow"
prerelease-package = { foo = "allow", bar = "if-necessary" }
```

`explicit` 모드는 사전 릴리스 식별자를 포함하는 자사(first-party) 요구 사항에 대해서만 사전 릴리스를 고려하고(안정
버전을 우선하며 필요한 경우에만 사전 릴리스로 대체함), 다른 모든 패키지에는 사전 릴리스를 허용하지 않습니다.

자세한 내용은 [사전 릴리스 호환성](../pip/compatibility.md#pre-release-compatibility)을 참조하세요.

## 다중 버전 해결

범용 해결에서는 플랫폼이나 Python 버전마다 다른 버전이 필요할 수 있으므로, 같은 lockfile 안에서 한 패키지가 서로 다른
버전이나 URL로 여러 번 나열될 수 있습니다.

`--fork-strategy` 설정을 사용하여 uv가 (1) 선택된 버전의 수를 최소화하는 것과 (2) 각 플랫폼에 가능한 최신 버전을
선택하는 것 사이에서 균형을 잡는 방식을 제어할 수 있습니다. 전자는 플랫폼 간의 일관성을 높이고, 후자는 가능한 곳에서 더
새로운 패키지 버전을 사용하게 합니다.

기본적으로(`--fork-strategy requires-python`) uv는 지원되는 각 Python 버전에 대해 각 패키지의 최신 버전을 선택하는
것을 최적화하면서, 플랫폼 전체에서 선택된 버전의 수를 최소화합니다.

예를 들어 Python 요구 사항이 `>=3.8`일 때 `numpy`를 해결하면 uv는 다음 버전을 선택합니다:

```txt
numpy==1.24.4 ; python_version == "3.8"
numpy==2.0.2 ; python_version == "3.9"
numpy==2.2.0 ; python_version >= "3.10"
```

이 해결은 NumPy 2.2.0 이상에는 최소한 Python 3.10이 필요하고, 이전 버전은 Python 3.8과 3.9와 호환된다는 사실을
반영합니다.

`--fork-strategy fewest`를 사용하면 uv는 대신 각 패키지에 대해 선택된 버전의 수를 최소화하며, 지원되는 더 넓은 범위의
Python 버전이나 플랫폼과 호환되는 이전 버전을 우선합니다.

예를 들어 위 상황에서 uv는 Python 3.9에는 `numpy==2.0.2`로, Python 3.10 이상에는 `numpy==2.2.0`으로 업그레이드하는
대신 모든 Python 버전에 `numpy==1.24.4`를 선택합니다.

## 의존성 제약 조건

pip과 마찬가지로 uv는 주어진 패키지의 허용 버전 집합을 좁히는 제약 조건 파일(`--constraint constraints.txt`)을
지원합니다. 제약 조건 파일은 요구 사항 파일과 비슷하지만, 제약 조건으로 나열되는 것만으로는 패키지가 해결에 포함되지
않습니다. 대신 제약 조건은 요청된 패키지가 이미 직접 의존성이나 전이 의존성으로 포함된 경우에만 적용됩니다. 제약 조건은
전이 의존성의 사용 가능한 버전 범위를 줄이는 데 유용합니다. 또한 둘 사이에 어떤 패키지가 겹치는지와 관계없이, 해결을
다른 해결된 버전 집합과 동기화된 상태로 유지하는 데 사용할 수도 있습니다.

## 의존성 재정의

의존성 재정의(override)를 사용하면 패키지의 선언된 의존성을 재정의하여 실패하거나 바람직하지 않은 해결을 우회할 수
있습니다. 재정의는 메타데이터에 달리 나와 있더라도 의존성이 패키지의 특정 버전과 호환된다는 것을 _알고 있는_ 경우에
유용한 최후의 수단입니다.

예를 들어 전이 의존성이 `pydantic>=1.0,<2.0` 요구 사항을 선언하지만 실제로는 `pydantic>=2.0`과도 _작동한다면_,
사용자는 재정의에 `pydantic>=1.0,<3`을 포함하여 선언된 의존성을 재정의할 수 있습니다. 그러면 리졸버가 더 새로운 버전의
`pydantic`을 선택할 수 있게 됩니다.

구체적으로 `pydantic>=1.0,<3`이 재정의로 포함되면 uv는 `pydantic`에 대해 선언된 모든 요구 사항을 무시하고 재정의로
대체합니다. 위 예제에서 `pydantic>=1.0,<2.0` 요구 사항은 완전히 무시되고 대신 `pydantic>=1.0,<3`으로 대체됩니다.

제약 조건은 패키지의 허용 버전 집합을 _줄이기만_ 할 수 있지만, 재정의는 허용 버전 집합을 _확장할_ 수 있어서 잘못된
버전 상한에 대한 해결책이 됩니다. 제약 조건과 마찬가지로 전역 재정의는 패키지에 대한 의존성을 추가하지 않으며, 직접
의존성이나 전이 의존성에서 그 패키지를 요청한 경우에만 적용됩니다.

`pyproject.toml`에서는 `tool.uv.override-dependencies`를 사용하여 재정의 목록을 정의하세요. pip 호환 인터페이스에서는
`--override` 옵션을 사용하여 제약 조건 파일과 같은 형식의 파일을 전달할 수 있습니다.

기본적으로 재정의는 직접 요구 사항을 포함하여 해당 이름의 의존성에 대한 모든 요구 사항에 적용됩니다. 인라인 테이블을
사용하여 재정의의 범위를 특정 패키지 버전의 의존성으로 한정할 수도 있습니다:

```toml
[tool.uv]
override-dependencies = [
    "foo>1",
    { package = { name = "bar", version = "0.0.5" }, dependencies = ["foo>2"] },
]
```

이 예제에서 `foo>1`은 전역 재정의이고, `foo>2`는 `bar==0.0.5`가 선언한 `foo`의 요구 사항을 대체합니다. `bar`가
`foo`에 대한 의존성을 선언하지 않으면 범위가 한정된 재정의가 이를 추가합니다. `bar`가 선언한 다른 의존성은 바뀌지
않습니다. `package`의 `version` 필드를 생략하면 범위가 한정된 재정의가 `bar`의 모든 버전에 적용됩니다. 같은 의존성에
대해서는 버전별 항목이 모든 버전 항목보다 우선하고, 범위가 한정된 재정의가 전역 재정의보다 우선합니다.

범위가 한정된 재정의는 현재 레지스트리 버전 지정자만 지원합니다. Git 소스를 포함한 직접 URL 소스와 경로 소스, 명시적
인덱스는 지원되지 않습니다.

`explicit` 사전 릴리스 모드에서, 범위가 한정된 재정의 중 하나라도 명시적인 사전 릴리스 지정자를 포함하면 전체 해결에서
그 패키지에 대해 안정 버전 우선 사전 릴리스 대체가 허용됩니다. 마찬가지로 범위가 한정된 재정의 중 하나라도 철회된(yanked)
버전을 정확히 고정하면, 그 범위가 선택되지 않더라도 전체 해결에서 그 패키지에 대해 철회된 버전을 후보로 선택할 수 있게
됩니다.

같은 패키지에 여러 재정의를 제공할 때는 [마커](#platform-markers)로 구분해야 합니다. 마커가 있는 의존성을 가진 패키지에
재정의를 사용하면, 마커가 참으로 평가되는지 거짓으로 평가되는지와 관계없이 그 의존성이 무조건 대체됩니다.

## 의존성 제외

의존성 제외는 의존성 그래프에서 패키지를 제거합니다. 기본적으로 제외는 직접 요구 사항을 포함하여 해당 이름의 의존성에
대한 모든 요구 사항에 적용됩니다:

```toml
[tool.uv]
exclude-dependencies = ["foo"]
```

제외의 범위를 특정 패키지 버전의 의존성으로 한정할 수도 있습니다:

```toml
[tool.uv]
exclude-dependencies = [
    { package = { name = "bar", version = "0.0.5" }, dependencies = ["foo"] },
]
```

이 예제에서는 `bar==0.0.5`가 선언한 `foo`의 요구 사항이 제거되고, 다른 패키지의 `foo` 요구 사항은 바뀌지 않습니다.
`package`의 `version` 필드를 생략하면 범위가 한정된 제외가 `bar`의 모든 버전에 적용됩니다. 버전별 항목이 모든 버전
항목보다 우선합니다.

범위가 한정된 제외를 범위가 한정된 재정의와 결합하여 한 의존성을 다른 의존성으로 교체할 수 있습니다:

```toml
[tool.uv]
override-dependencies = [
    { package = { name = "bar", version = "0.0.5" }, dependencies = ["pytorch-lightning"] },
]
exclude-dependencies = [
    { package = { name = "bar", version = "0.0.5" }, dependencies = ["lightning"] },
]
```

일치하는 범위에서 같은 의존성이 재정의되면서 제외되면 제외가 우선합니다.

## 의존성 메타데이터

해결하는 동안 uv는 만나는 각 패키지의 메타데이터를 해결하여 그 의존성을 파악해야 합니다. 이 메타데이터는 패키지 인덱스의
정적 파일로 제공되는 경우가 많지만, 소스 배포판만 제공하는 패키지에서는 메타데이터를 미리 사용할 수 없을 수 있습니다.

이런 경우 uv는 메타데이터를 파악하기 위해 (`setup.py`를 호출하는 등) 패키지를 빌드해야 합니다. 이로 인해 해결 중에 성능
저하가 발생할 수 있습니다. 또한 모든 플랫폼에서 패키지를 빌드할 수 있어야 한다는 요구 사항이 생기는데, 실제로는 그렇지
않을 수 있습니다.

예를 들어 Linux에서만 빌드하고 설치해야 하며 macOS나 Windows에서는 성공적으로 빌드되지 않는 패키지가 있을 수 있습니다.
uv는 이런 상황에서도 완벽하게 유효한 lockfile을 만들 수 있지만, 그러려면 패키지를 빌드해야 하고 이는 Linux가 아닌
플랫폼에서 실패합니다.

`tool.uv.dependency-metadata` 테이블을 사용하여 이러한 의존성의 정적 메타데이터를 미리 제공할 수 있습니다. 그러면 uv가
빌드 단계를 건너뛰고 대신 제공된 메타데이터를 사용할 수 있습니다.

예를 들어 `chumpy`의 메타데이터를 미리 제공하려면 `pyproject.toml`에 `dependency-metadata`를 포함하세요:

```toml
[[tool.uv.dependency-metadata]]
name = "chumpy"
version = "0.70"
requires-dist = ["numpy>=1.8.1", "scipy>=0.13.0", "six>=1.11.0"]
```

이러한 선언은 패키지가 정적 메타데이터를 미리 선언하지 _않는_ 경우를 위한 것이지만,
[빌드 격리를 비활성화](projects/config.md#build-isolation)해야 하는 패키지에도 유용합니다. 이런 경우 패키지를
해결하기 전에 사용자 정의 빌드 환경을 만드는 것보다 패키지 메타데이터를 미리 선언하는 것이 더 쉬울 수 있습니다.

예를 들어 이전 버전의 `flash-attn`은 정적 메타데이터를 선언하지 않았습니다. `flash-attn`의 메타데이터를 미리 선언하면
uv는 (그 자체로 `torch`를 설치해야 하는) 소스 빌드 없이 `flash-attn`을 해결할 수 있습니다:

```toml
[project]
name = "project"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = ["flash-attn"]

[tool.uv.sources]
flash-attn = { git = "https://github.com/Dao-AILab/flash-attention", tag = "v2.6.3" }

[[tool.uv.dependency-metadata]]
name = "flash-attn"
version = "2.6.3"
requires-dist = ["torch", "einops"]
```

의존성 재정의와 마찬가지로 `tool.uv.dependency-metadata`는 패키지의 메타데이터가 잘못되었거나 불완전한 경우, 또는
패키지 인덱스에서 패키지를 사용할 수 없는 경우에도 사용할 수 있습니다. 의존성 재정의는 패키지의 허용 버전을 전역으로
재정의할 수 있게 하고, 메타데이터 재정의는 _특정 패키지_ 의 선언된 메타데이터를 재정의할 수 있게 합니다.

직접 URL의 변형 wheel의 경우, `tool.uv.dependency-metadata`가 의존성을 제공하더라도 wheel의 `METADATA`를 파싱할 수
있어야 합니다. 예를 들어 재정의로 잘못된 버전 제약 조건을 교체할 수 있지만, 원래의 `Requires-Dist` 항목은 유효한
구문을 사용해야 합니다.

!!! note

    `tool.uv.dependency-metadata`의 `version` 필드는 레지스트리 기반 의존성에서는 선택 사항이지만(생략하면 uv는
    메타데이터가 패키지의 모든 버전에 적용된다고 가정함), (Git 의존성 같은) 직접 URL 의존성에서는 _필수_ 입니다.

`tool.uv.dependency-metadata` 테이블의 항목은
[Metadata 2.3](https://packaging.python.org/en/latest/specifications/core-metadata/) 명세를 따르지만, uv는
`name`, `version`, `requires-dist`, `requires-python`, `provides-extra`만 읽습니다. `version` 필드도 선택
사항으로 간주됩니다. 생략하면 지정한 패키지의 모든 버전에 그 메타데이터가 사용됩니다.

## 충돌하는 의존성

uv는 프로젝트가 선언한 모든 의존성이 서로 호환될 것을 요구하며, lockfile을 만들 때 모든 의존성을 함께 해결합니다.
여기에는 프로젝트 의존성, 선택적 의존성("extra"), 의존성 그룹(개발 의존성)이 포함됩니다.

한 extra에 선언된 의존성이 다른 extra의 의존성과 호환되지 않으면, uv는 프로젝트의 요구 사항을 해결하지 못하고 오류를
표시합니다. 예를 들어 서로 충돌하는 두 개의 선택적 의존성 집합을 살펴보겠습니다:

```toml title="pyproject.toml"
[project.optional-dependencies]
extra1 = ["numpy==2.1.2"]
extra2 = ["numpy==2.0.0"]
```

위 의존성으로 `uv lock`을 실행하면 해결이 실패합니다:

```console
$ uv lock
  x No solution found when resolving dependencies:
  `-> Because myproject[extra2] depends on numpy==2.0.0 and myproject[extra1] depends on numpy==2.1.2, we can conclude that myproject[extra1] and
      myproject[extra2] are incompatible.
      And because your project requires myproject[extra1] and myproject[extra2], we can conclude that your projects's requirements are unsatisfiable.
```

이를 해결하기 위해 uv는 충돌을 명시적으로 선언하는 것을 지원합니다. `extra1`과 `extra2`가 충돌한다고 지정하면 uv는
이를 별도로 해결합니다. `tool.uv` 섹션에 충돌을 지정하세요:

```toml title="pyproject.toml"
[tool.uv]
conflicts = [
    [
      { extra = "extra1" },
      { extra = "extra2" },
    ],
]
```

이제 `uv lock`을 실행하면 성공합니다. 하지만 이제 `extra1`과 `extra2`를 동시에 설치할 수 없습니다:

```console
$ uv sync --extra extra1 --extra extra2
Resolved 3 packages in 14ms
error: extra `extra1`, extra `extra2` are incompatible with the declared conflicts: {`myproject[extra1]`, `myproject[extra2]`}
```

이 오류는 `extra1`과 `extra2`를 모두 설치하면 같은 환경에 한 패키지의 서로 다른 두 버전이 설치되기 때문에 발생합니다.

충돌하는 선택적 의존성을 처리하는 위의 전략은 의존성 그룹에도 사용할 수 있습니다:

```toml title="pyproject.toml"
[dependency-groups]
group1 = ["numpy==2.1.2"]
group2 = ["numpy==2.0.0"]

[tool.uv]
conflicts = [
    [
      { group = "group1" },
      { group = "group2" },
    ],
]
```

충돌하는 extra와의 유일한 차이점은 `extra` 대신 `group` 키를 사용해야 한다는 것입니다.

여러 프로젝트가 있는 워크스페이스를 사용할 때도 같은 제한이 적용됩니다. uv는 모든 워크스페이스 멤버가 서로 호환될 것을
요구합니다. 마찬가지로 워크스페이스 멤버 간의 충돌도 선언할 수 있습니다.

예를 들어 다음 워크스페이스를 살펴보겠습니다:

```toml title="member1/pyproject.toml"
[project]
name = "member1"

[project.optional-dependencies]
extra1 = ["numpy==2.1.2"]
```

```toml title="member2/pyproject.toml"
[project]
name = "member2"

[project.optional-dependencies]
extra2 = ["numpy==2.0.0"]
```

서로 다른 워크스페이스 멤버에 있는 extra 간의 충돌을 선언하려면 `package` 키를 사용하세요:

```toml title="pyproject.toml"
[tool.uv]
conflicts = [
    [
      { package = "member1", extra = "extra1" },
      { package = "member2", extra = "extra2" },
    ],
]
```

한 워크스페이스 멤버의 프로젝트 의존성(즉, `project.dependencies`)이 다른 멤버의 extra와 충돌할 수도 있습니다. 예:

```toml title="member1/pyproject.toml"
[project]
name = "member1"
dependencies = ["numpy==2.1.2"]
```

```toml title="member2/pyproject.toml"
[project]
name = "member2"

[project.optional-dependencies]
extra2 = ["numpy==2.0.0"]
```

이 충돌도 `package` 키를 사용하여 선언할 수 있습니다:

```toml title="pyproject.toml"
[tool.uv]
conflicts = [
    [
      { package = "member1" },
      { package = "member2", extra = "extra2" },
    ],
]
```

마찬가지로 일부 워크스페이스 멤버의 프로젝트 의존성이 서로 충돌할 수도 있습니다:

```toml title="member1/pyproject.toml"
[project]
name = "member1"
dependencies = ["numpy==2.1.2"]
```

```toml title="member2/pyproject.toml"
[project]
name = "member2"
dependencies = ["numpy==2.0.0"]
```

이 충돌도 `package` 키를 사용하여 선언할 수 있습니다:

```toml title="pyproject.toml"
[tool.uv]
conflicts = [
    [
      { package = "member1" },
      { package = "member2" },
    ],
]
```

이러한 워크스페이스 멤버는 함께 설치할 수 없습니다. 예를 들어 워크스페이스 루트에서 다음과 같이 정의할 수 없습니다:

```toml title="pyproject.toml"
[project]
name = "root"
dependencies = ["member1", "member2"]
```

## 하한

기본적으로 `uv add`는 의존성에 하한을 추가하며, uv로 프로젝트를 관리할 때 직접 의존성에 하한이 없으면 uv가 경고를
표시합니다.

하한은 "정상적인 경우"에는 중요하지 않지만 의존성 충돌이 있는 경우에는 중요합니다. 예를 들어 두 패키지가 필요한
프로젝트에서 그 패키지들의 의존성이 충돌한다고 해 봅시다. 리졸버는 두 패키지의 제약 조건 안에 있는 모든 버전의 모든
조합을 확인해야 합니다. 모든 조합이 충돌하면 의존성을 만족할 수 없으므로 오류가 보고됩니다. 하한이 없으면 리졸버는
패키지의 가장 오래된 버전까지 되돌아갈 수 있습니다(그리고 자주 그렇게 합니다). 이는 느리다는 점에서만 문제가 되는 것이
아닙니다. 오래된 버전의 패키지는 빌드에 실패하는 경우가 많고, 리졸버가 충돌하는 패키지에 의존하지 않을 만큼 오래되었지만
사용자의 코드와도 작동하지 않는 버전을 선택하게 될 수도 있습니다.

하한은 라이브러리를 작성할 때 특히 중요합니다. 라이브러리가 작동하는 각 의존성의 가장 낮은 버전을 선언하고,
[`--resolution lowest`나 `--resolution lowest-direct`](#resolution-strategy)로 테스트하여 경계가 올바른지
검증하는 것이 중요합니다. 그렇지 않으면 사용자가 라이브러리 의존성 중 하나의 오래되고 호환되지 않는 버전을 받게 되어,
라이브러리가 예상치 못한 오류로 실패할 수 있습니다.

## 재현 가능한 해결

uv는 해결을 특정 날짜 이전에 업로드된 배포판으로 제한하는 `--exclude-newer` 옵션을 지원하며, 이를 통해 새 패키지
릴리스와 관계없이 설치를 재현할 수 있습니다. 날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포판 아티팩트의 업로드
시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교됩니다. 날짜는
[RFC 3339](https://www.rfc-editor.org/rfc/rfc3339.html) 타임스탬프(예: `2006-12-02T02:07:43Z`)나, 시스템에
구성된 시간대에서 같은 형식의 로컬 날짜(예: `2006-12-02`)로 지정할 수 있습니다.

!!! important

    패키지 인덱스는 [`PEP 700`](https://peps.python.org/pep-0700/)에 명시된 `upload-time` 필드를 지원해야 합니다. 주어진
    배포판에 이 필드가 없으면, `--exclude-newer-package <package>=false`로 패키지를 제외 대상에서 빼거나, 인덱스에 자체
    `exclude-newer` 값이 구성되어 있거나, `[[tool.uv.index]] exclude-newer = false`로 인덱스를 제외 대상에서 빼지 않는 한
    그 배포판은 사용할 수 없는 것으로 취급됩니다. PyPI는 모든 패키지에 `upload-time`을 제공합니다.

재현성을 보장하기 위해, 만족할 수 없는 해결에 대한 메시지에는 `--exclude-newer` 플래그 때문에 배포판이 제외되었다는
사실이 언급되지 않습니다. 더 새로운 배포판은 존재하지 않는 것처럼 취급됩니다.

!!! note

    `--exclude-newer` 옵션은 (Git 의존성 등과 달리) 레지스트리에서 읽는 패키지에만 적용됩니다. 또한 `uv pip` 인터페이스를
    사용할 때, `--reinstall` 플래그를 제공하지 않는 한 uv는 이전에 설치된 패키지를 다운그레이드하지 않습니다. 플래그를
    제공하면 uv가 새로 해결을 수행합니다.

이 옵션은 `pyproject.toml`에서도 지원됩니다. 예:

```toml title="pyproject.toml"
[tool.uv]
exclude-newer = "2006-12-02T02:07:43Z"
```

구성 파일에서 `exclude-newer`나 `exclude-newer-package`의 날짜나 날짜/시각에 UTC 오프셋이 없으면 uv가 경고를
표시합니다. 기준 시점이 시스템 시간대에 따라 달라지므로, uv는 여러 머신에서 기준 시점을 일관되게 유지하는 데 사용할 수
있는 동등한 UTC 타임스탬프를 제안합니다.
[`local-date-exclude-newer` 미리 보기 기능](preview.md#local-date-exclude-newer)을 활성화하면 이 경고가 오류로
바뀝니다.

명령줄과 `UV_EXCLUDE_NEWER`에서는 미리 보기 기능이 활성화되어 있어도 uv가 로컬 날짜를 경고 없이 받아들이고 시스템
시간대를 사용합니다.

우선순위가 더 낮은 구성 소스의 전역 기준 시점을 비활성화하려면 `--exclude-newer false`를 전달하거나,
`UV_EXCLUDE_NEWER=false`를 설정하거나, 우선순위가 더 높은 구성 파일에 `exclude-newer = false`를 설정하세요.

특정 패키지에 대해 값을 지정할 수도 있습니다. 예를 들어 `--exclude-newer-package setuptools=2006-12-02`를
사용하거나 다음과 같이 합니다:

```toml title="pyproject.toml"
[tool.uv]
exclude-newer-package = { setuptools = "2006-12-02T02:07:43Z" }
```

패키지 옵션은 패키지를 제한에서 제외하는 `<package>=false`도 받습니다. 예를 들어
`--exclude-newer-package setuptools=false`를 사용하거나 다음과 같이 합니다:

```toml title="pyproject.toml"
[tool.uv]
exclude-newer-package = { setuptools = false }
```

이는 패키지의 더 새로운 버전을 일시적으로 사용하거나, 업로드 시각을 게시하지 않는 인덱스에서 패키지를 해결할 수 있게 하는
데 유용합니다.

패키지별 값은 전역 값과 인덱스별 값 모두보다 우선합니다.

마찬가지로 개별 인덱스가 전역 기준 시점을 재정의할 수 있습니다:

```toml title="pyproject.toml"
[tool.uv]
exclude-newer = "2006-12-02T02:07:43Z"

[[tool.uv.index]]
name = "internal"
url = "https://internal.example.com/simple"
exclude-newer = "7 days"
```

또는 그 인덱스에서 완전히 비활성화할 수 있습니다:

```toml title="pyproject.toml"
[[tool.uv.index]]
name = "internal"
url = "https://internal.example.com/simple"
exclude-newer = false
```

이는 `upload-time`을 게시하지 않는 비공개 인덱스나, 다른 곳에서는 전역 동작을 유지하면서 특정 인덱스에 다른 재현성 기간을
적용하는 데 유용합니다.

## 의존성 쿨다운

uv는 일정 기간보다 새로운 패키지를 해결에서 무시하는 의존성 "쿨다운"도 지원합니다. 이는 커뮤니티가 새 버전의 패키지를
검증할 기회를 가질 때까지 패키지 업데이트를 늦춰 보안 태세를 개선하는 좋은 방법입니다.

이 기능은 [`exclude-newer` 옵션](#reproducible-resolutions)을 통해 사용할 수 있으며 같은 의미 체계를 공유합니다.

절대값 대신 기간을 지정하여 의존성 쿨다운을 정의하세요. "친숙한" 기간(예: `24 hours`, `1 week`, `30 days`)이나 ISO
8601 기간(예: `PT24H`, `P7D`, `P30D`)을 사용할 수 있습니다.

!!! note

    기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 해석됩니다(예: DST 전환은
    무시됨). 월이나 연 같은 달력 단위는 본질적으로 길이가 일정하지 않으므로 허용되지 않습니다.

해결에 기간을 사용하면 현재 시각을 기준으로 타임스탬프가 계산됩니다. `uv.lock` 파일을 사용할 때는 타임스탬프가
lockfile에 포함됩니다. uv는 현재 시각이 바뀐다고 해서 lockfile을 업데이트하지 않으며, 대신 `--upgrade`나 `--refresh`를
사용하는 경우처럼 새로 해결을 수행할 때 타임스탬프를 업데이트합니다.

이 옵션은 `pyproject.toml`에서도 지원됩니다. 예:

```toml title="pyproject.toml"
[tool.uv]
exclude-newer = "1 week"
```

특정 패키지에 대해 값을 지정할 수도 있습니다. 예를 들어 `--exclude-newer-package "setuptools=30 days"`를
사용하거나 다음과 같이 합니다:

```toml title="pyproject.toml"
[tool.uv]
exclude-newer = "1 week"
exclude-newer-package = { setuptools = "30 days" }
```

## 소스 배포판

[PEP 625](https://peps.python.org/pep-0625/)는 패키지가 소스 배포판을 gzip tarball(`.tar.gz`) 아카이브로 배포해야
한다고 명시합니다. 이 명세 이전에는 다른 아카이브 형식도 허용되었으며, 하위 호환성을 위해 이를 지원해야 합니다.

!!! important

    0.12부터 uv는 하위 호환성을 위해 여전히 허용되는 `.zip` 아카이브를 제외하고, [PEP 625]의 확장자 요구 사항을 따르지 않는
    소스 배포판을 거부합니다.

## lockfile 버전 관리

`uv.lock` 파일은 버전이 있는 스키마를 사용합니다. 스키마 버전은 lockfile의 `version` 필드에 포함됩니다.

주어진 uv 버전은 같은 스키마 버전의 lockfile을 읽고 쓸 수 있지만, 스키마 버전이 더 높은 lockfile은 거부합니다. 예를
들어 사용 중인 uv 버전이 스키마 v1을 지원한다면, `uv lock`은 스키마 v2인 기존 lockfile을 만나면 오류를 발생시킵니다.

스키마 업데이트가 하위 호환성을 유지했다면, 스키마 v2를 지원하는 uv 버전이 스키마 v1인 lockfile을 _읽을 수도
있습니다_. 하지만 이는 보장되지 않으며, uv는 오래된 스키마 버전의 lockfile을 만나면 오류와 함께 종료될 수 있습니다.

스키마 버전은 공개 API의 일부로 간주되므로, 호환성을 깨는 변경으로서 마이너 릴리스에서만
올라갑니다([버전 관리](../reference/policies/versioning.md) 참조). 따라서 주어진 uv 마이너 릴리스에 속하는 모든 uv 패치
버전은 완전한 lockfile 호환성이 보장됩니다. 다시 말해 lockfile은 서로 다른 마이너 릴리스 사이에서만 거부될 수 있습니다.

lockfile의 `revision` 필드는 lockfile에 대한 하위 호환되는 변경을 추적하는 데 사용됩니다. 예를 들어 배포판에 새 필드를
추가하는 경우입니다. 이전 버전의 uv는 더 새로운 리비전의 lockfile을 읽고 설치할 수 있습니다. 하지만 이전 버전의 uv는
인식하지 못하는 리비전의 lockfile을 변경하는 것은 거부합니다. 더 새로운 버전의 필드를 잃을 수 있기 때문입니다.

## 더 알아보기

리졸버의 내부 동작에 대한 자세한 내용은 [리졸버 레퍼런스](../reference/internals/resolver.md) 문서를 참조하세요.
