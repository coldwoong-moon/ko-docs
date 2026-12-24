<!-- 원문: https://docs.astral.sh/uv/pip/compatibility/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# `pip` 및 `pip-tools`와의 호환성

uv는 일반적인 `pip`과 `pip-tools` 워크플로를 그대로 대체하도록 설계되었습니다.

간단히 말해, 기존 `pip`과 `pip-tools` 사용자가 패키징 워크플로를 크게 바꾸지 않고 uv로 전환할 수 있게 하는 것이
목적입니다. 대부분의 경우 `pip install`을 `uv pip install`로 바꾸기만 하면 "그냥 작동"해야 합니다.

하지만 uv는 `pip`의 _정확한_ 복제품이 되려는 것이 _아니며_, 일반적인 `pip` 워크플로에서 멀어질수록 동작의 차이를 만날
가능성이 커집니다. 어떤 차이는 알려져 있고 의도적인 것이고, 어떤 차이는 구현 세부 사항의 결과이며, 어떤 차이는 버그일
수 있습니다.

이 문서에서는 uv와 `pip`의 알려진 차이점과 함께 그 근거, 해결 방법, 향후 호환성에 대한 의도를 설명합니다.

## 구성 파일과 환경 변수

uv는 `pip.conf`나 `PIP_INDEX_URL`처럼 `pip` 전용인 구성 파일이나 환경 변수를 읽지 않습니다.

다른 도구를 위한 구성 파일과 환경 변수를 읽는 데는 여러 단점이 있습니다:

1. 사용자가 형식, 파서 등의 버그에 의존하게 되므로, 대상 도구와 버그까지 똑같은 호환성이 필요합니다.
2. 대상 도구가 어떤 식으로든 형식을 _바꾸면_, uv도 동등한 방식으로 바꿔야 하는 상황에 묶이게 됩니다.
3. 그 구성에 어떤 식으로든 버전이 있다면, uv는 사용자가 대상 도구의 _어떤 버전을_ 사용하려고 하는지 알아야 합니다.
4. uv가 대상 도구에 없는 설정이나 구성을 도입할 수 없게 됩니다. 그러지 않으면 `pip.conf`(또는 이와 비슷한 것)를 더 이상
   `pip`에서 사용할 수 없게 되기 때문입니다.
5. uv가 실제로는 동작에 영향을 주지 않는 설정을 읽게 되고, 많은 사용자가 uv가 다른 도구를 위한 구성 파일을 읽을 것으로
   예상하지 _않을_ 수 있으므로 사용자에게 혼란을 줄 수 있습니다.

대신 uv는 `UV_INDEX_URL` 같은 자체 환경 변수를 지원합니다. 또한 `uv.toml` 파일이나 `pyproject.toml`의
`[tool.uv.pip]` 섹션에서 영구 구성을 지원합니다. 자세한 내용은
[구성 파일](../concepts/configuration-files.md)을 참조하세요.

## 사전 릴리스 호환성

기본적으로(`if-necessary`) uv는 사전 릴리스보다 안정 버전을 우선하며, 활성 제약 조건을 만족하는 모든 안정 후보가 해결
중에 거부된 경우에만 사전 릴리스로 대체합니다.

예를 들어 `c==1.0`과 `c==2.0a1`만 사용할 수 있다고 가정해 보겠습니다. `c>=1`과 `a -> c>=0.5a1`은 함께 두 버전을
모두 허용하지만, uv는 어떤 요구 사항이 먼저 발견되었는지와 관계없이 `c==1.0`을 선택합니다. 다른 활성 요구 사항이
`c==1.0`을 거부하면 uv는 `c==2.0a1`로 대체합니다.

안정 후보를 먼저 우선하지 않고 모든 패키지에 대해 사전 릴리스를 고려하려면 `--prerelease allow`를, 완전히 제외하려면
`--prerelease disallow`를 사용하세요.

`explicit` 모드는 사전 릴리스 식별자를 포함하는 자사(first-party) 요구 사항에 대해서만 사전 릴리스를 고려하고(안정
버전을 우선하며 필요한 경우에만 사전 릴리스로 대체함), 다른 모든 패키지에는 사전 릴리스를 허용하지 않습니다.

!!! note

    pip 26.0 이전에는 이 동작이 일관되지 않았습니다.

의존성 요구 사항이 해결 중에 점진적으로 발견되기 때문에, 사전 릴리스는 모델링하기
[어렵기로 악명이 높습니다](https://pubgrub-rs-guide.pages.dev/limitations/prerelease_versions). uv는 사전
릴리스보다 안정 후보를 먼저 시도하면서 각 패키지의 후보 전체 집합을 고정된 상태로 유지하므로, PubGrub이 학습한 비호환성을
무효화하지 않고도 되돌아가기를 통해 사전 릴리스에 도달할 수 있습니다.

## 여러 인덱스에 존재하는 패키지

uv와 `pip` 모두에서 사용자는 주어진 패키지의 사용 가능한 버전을 검색할 여러 패키지 인덱스를 지정할 수 있습니다. 하지만
uv와 `pip`은 여러 인덱스에 존재하는 패키지를 처리하는 방식이 다릅니다.

예를 들어 회사가 비공개 인덱스(`--extra-index-url`)에 `requests`의 내부 버전을 게시하면서, 기본적으로 PyPI에서
패키지를 설치하는 것도 허용한다고 해 봅시다. 이 경우 비공개 `requests`는 PyPI의 공개
[`requests`](https://pypi.org/project/requests/)와 충돌합니다.

uv는 여러 인덱스에서 패키지를 검색할 때 인덱스를 순서대로 순회하며(기본 인덱스보다 `--extra-index-url`을 우선함),
일치하는 것을 찾자마자 검색을 중단합니다. 즉, 패키지가 여러 인덱스에 존재하면 uv는 후보 버전을 그 패키지가 있는 첫 번째
인덱스의 버전으로 제한합니다.

반면 `pip`은 모든 인덱스의 후보 버전을 합치고, 합친 집합에서 가장 좋은 버전을 선택합니다. 다만 인덱스를 검색하는
[순서에 대해서는 어떤 보장도 하지 않으며](https://github.com/pypa/pip/issues/5045#issuecomment-369521345),
여러 인덱스에 걸쳐서도 패키지가 이름과 버전 기준으로 고유할 것으로 기대합니다.

uv의 동작에서는 패키지가 내부 인덱스에 존재하면 항상 내부 인덱스에서 설치되어야 하고 PyPI에서는 절대 설치되지 않아야
합니다. 이는 공격자가 내부 패키지와 같은 이름의 악성 패키지를 PyPI에 게시하여 내부 패키지 대신 악성 패키지가 설치되게
하는 "의존성 혼동(dependency confusion)" 공격을 막기 위한 것입니다. 예를 들어 2022년 12월의
[`torchtriton` 공격](https://pytorch.org/blog/compromised-nightly-dependency/)을 참조하세요.

v0.1.39부터 사용자는 `--index-strategy` 명령줄 옵션이나 `UV_INDEX_STRATEGY` 환경 변수로 여러 인덱스에 대해 `pip`
방식의 동작을 선택할 수 있습니다. 다음 값을 지원합니다:

- `first-index`(기본값): 모든 인덱스에서 각 패키지를 검색하되, 기본 인덱스 URL보다 `--extra-index-url` 인덱스를
  우선하면서 후보 버전을 패키지가 있는 첫 번째 인덱스의 버전으로 제한합니다.
- `unsafe-first-match`: 모든 인덱스에서 각 패키지를 검색하되, 다른 인덱스에 더 새로운 버전이 있더라도 호환되는 버전이
  있는 첫 번째 인덱스를 우선합니다.
- `unsafe-best-match`: 모든 인덱스에서 각 패키지를 검색하고, 후보 버전을 모두 합친 집합에서 가장 좋은 버전을
  선택합니다.

`unsafe-best-match`는 `pip`의 동작에 가장 가깝지만 사용자를 "의존성 혼동" 공격의 위험에 노출시킵니다.

uv는 패키지를 전용 인덱스에 고정하는 것도 지원하므로([_인덱스_](../concepts/indexes.md#pinning-a-package-to-an-index)
참조), 주어진 패키지를 _항상_ 특정 인덱스에서 설치할 수 있습니다.

## PEP 517 빌드 격리

uv는 `pypa/build`를 따르고, 향후 `pip`이 PEP 517 빌드를 기본값으로 삼을 것을
예상하여([pypa/pip#9175](https://github.com/pypa/pip/issues/9175)), 기본적으로
(`pip install --use-pep517`과 유사하게) [PEP 517](https://peps.python.org/pep-0517/) 빌드 격리를 사용합니다.

빌드 시점 의존성이 누락되어 패키지 설치에 실패한다면 패키지의 더 새로운 버전을 사용해 보세요. 문제가 계속되면 패키지
유지 관리자에게 이슈를 제출하여, 올바른 PEP 517 빌드 시점 의존성을 선언하도록 패키징 설정을 업데이트해 달라고 요청하는
것을 고려하세요.

해결책으로, 다음과 같이 패키지의 빌드 의존성을 미리 설치한 다음 `--no-build-isolation`과 함께 `uv pip install`을
실행할 수 있습니다:

```shell
uv pip install wheel && uv pip install --no-build-isolation biopython==1.77
```

PEP 517 빌드 격리에서 실패하는 것으로 알려진 패키지 목록은
[#2252](https://github.com/astral-sh/uv/issues/2252)를 참조하세요.

## 전이 URL 의존성

uv는 URL 의존성(예: `ruff @ https://...`)을 최우선으로 지원하지만, _전이_ URL 의존성을 처리하는 방식이 두 가지 점에서
pip과 다릅니다.

첫째, uv는 URL이 아닌 의존성이 해결에 URL 의존성을 도입하지 않는다고 가정합니다. 다시 말해 레지스트리에서 가져온
의존성은 그 자체로 URL에 의존하지 않는다고 가정합니다. URL이 아닌 의존성이 실제로 URL 의존성을 _도입하면_, uv는 해결
중에 그 URL 의존성을 거부합니다. (PyPI는 게시된 패키지가 URL 의존성에 의존하는 것을 허용하지 않습니다. 다른 레지스트리는
더 관대할 수 있습니다.)

둘째, 제약 조건(`--constraint`)이나 재정의(`--override`)가 직접 URL 의존성으로 정의되어 있고 제약을 받는 패키지에 자체
직접 URL 의존성이 있는 경우, 그 URL이 입력 요구 사항 집합의 다른 곳에서 참조되지 않으면 uv는 해결 중에 그 전이 직접 URL
의존성을 _거부할 수도_ 있습니다.

uv가 전이 URL 의존성을 거부하면 가장 좋은 방법은 관련 `pyproject.toml`이나 `requirement.in` 파일에 URL 의존성을 직접
의존성으로 제공하는 것입니다. 위의 제약은 직접 의존성에는 적용되지 않기 때문입니다.

## 기본적으로 가상 환경 사용

`uv pip install`과 `uv pip sync`는 기본적으로 가상 환경에서 작동하도록 설계되었습니다.

구체적으로 uv는 항상 현재 활성화된 가상 환경에 패키지를 설치하거나, (활성화되지 않았더라도) 현재 디렉터리나 상위
디렉터리에서 이름이 `.venv`인 가상 환경을 검색합니다.

이는 활성 가상 환경이 없으면 전역 환경에 패키지를 설치하고 비활성 가상 환경은 검색하지 않는 `pip`과 다릅니다.

uv에서는 `--python /path/to/python` 옵션으로 Python 실행 파일의 경로를 제공하거나, `pip`처럼 `PATH`에서 찾은 첫 번째
Python 인터프리터에 설치하는 `--system` 플래그를 사용하여 가상 환경이 아닌 환경에 설치할 수 있습니다.

다시 말해 uv는 기본값을 뒤집어서, 시스템 Python에 설치하려면 명시적으로 선택하도록 요구합니다. 시스템 Python에 설치하면
손상이나 다른 문제가 생길 수 있으므로 제한된 상황에서만 해야 합니다.

자세한 내용은
["임의의 Python 환경 사용하기"](environments.md#using-arbitrary-python-environments)를 참조하세요.

## 해결 전략

주어진 의존성 지정자 집합에 대해 설치할 패키지의 "올바른" 집합이 하나뿐이지 않은 경우가 많습니다. 대신 지정자를 만족하는
유효한 패키지 집합이 많이 있습니다.

`pip`과 uv는 모두 설치될 패키지의 _정확한_ 집합에 대해 어떤 보장도 하지 않으며, 해결이 일관되고 결정론적이며 지정자를
준수한다는 것만 보장합니다. 따라서 어떤 경우에는 `pip`과 uv가 서로 다른 해결을 만들지만, 두 해결은 똑같이 유효해야
_합니다_.

예를 들어 다음을 살펴보겠습니다:

```requirements title="requirements.in"
starlette
fastapi
```

이 글을 쓰는 시점에 가장 최근의 `starlette` 버전은 `0.37.2`이고 가장 최근의 `fastapi` 버전은 `0.110.0`입니다. 하지만
`fastapi==0.110.0`도 `starlette`에 의존하며 `starlette>=0.36.3,<0.37.0`이라는 상한을 도입합니다.

리졸버가 가장 최근 버전의 `starlette`를 포함하는 것을 우선한다면, `starlette`의 상한이 없는 이전 버전의 `fastapi`를
사용해야 합니다. 실제로는 `fastapi==0.1.17`까지 되돌아가야 합니다:

```requirements title="requirements.txt"
# This file was autogenerated by uv via the following command:
#    uv pip compile requirements.in
annotated-types==0.6.0
    # via pydantic
anyio==4.3.0
    # via starlette
fastapi==0.1.17
idna==3.6
    # via anyio
pydantic==2.6.3
    # via fastapi
pydantic-core==2.16.3
    # via pydantic
sniffio==1.3.1
    # via anyio
starlette==0.37.2
    # via fastapi
typing-extensions==4.10.0
    # via
    #   pydantic
    #   pydantic-core
```

반대로 리졸버가 가장 최근 버전의 `fastapi`를 포함하는 것을 우선한다면, 상한을 만족하는 이전 버전의 `starlette`를 사용해야
합니다. 실제로는 `starlette==0.36.3`까지 되돌아가야 합니다:

```requirements title="requirements.txt"
# This file was autogenerated by uv via the following command:
#    uv pip compile requirements.in
annotated-types==0.6.0
    # via pydantic
anyio==4.3.0
    # via starlette
fastapi==0.110.0
idna==3.6
    # via anyio
pydantic==2.6.3
    # via fastapi
pydantic-core==2.16.3
    # via pydantic
sniffio==1.3.1
    # via anyio
starlette==0.36.3
    # via fastapi
typing-extensions==4.10.0
    # via
    #   fastapi
    #   pydantic
    #   pydantic-core
```

uv의 해결이 `pip`과 바람직하지 않은 방식으로 다르다면, 지정자가 너무 느슨하므로 더 엄격하게 하는 것을 고려해야 한다는
신호인 경우가 많습니다. 예를 들어 `starlette`와 `fastapi`의 경우 사용자가 `fastapi>=0.110.0`을 요구할 수 있습니다.

## `pip check`

현재 `uv pip check`는 다음과 같은 진단을 표시합니다:

- 패키지에 `METADATA` 파일이 없거나 `METADATA` 파일을 파싱할 수 없음.
- 패키지의 `Requires-Python` 하한이 실행 중인 인터프리터의 Python 버전을 제외함. 상한은 해결할 때와 마찬가지로
  [무시됩니다](#requires-python-upper-bounds).
- 패키지가 설치되지 않은 패키지에 의존함.
- 패키지가 의존하는 패키지가 설치되어 있지만 호환되지 않는 버전임.
- 가상 환경에 한 패키지의 여러 버전이 설치되어 있음.

어떤 경우에는 `uv pip check`가 `pip check`는 표시하지 않는 진단을 표시하며 그 반대의 경우도 있습니다. 예를 들어
`uv pip check`와 달리 `pip check`는 현재 환경에 한 패키지의 여러 버전이 설치되어 있어도 경고하지 _않습니다_.

## `--user`와 `user` 설치 방식

uv는 `user` 설치 방식에 따라 패키지를 설치하는 `--user` 플래그를 지원하지 않습니다. 대신 가상 환경을 사용하여 패키지
설치를 격리하는 것을 권장합니다.

또한 pip은 일부 시스템에서 시스템 Python에 설치하는 경우처럼 사용자에게 대상 디렉터리에 대한 쓰기 권한이 없음을
감지하면 `user` 설치 방식으로 대체합니다. uv는 그러한 대체를 구현하지 않습니다.

자세한 내용은 [#2077](https://github.com/astral-sh/uv/issues/2077)을 참조하세요.

## `--only-binary` 강제

`--only-binary` 인자는 설치를 미리 빌드된 바이너리 배포판으로 제한하는 데 사용됩니다. `--only-binary :all:`을 제공하면
pip과 uv 모두 PyPI와 다른 레지스트리의 소스 배포판을 빌드하는 것을 거부합니다.

하지만 의존성이 직접 URL로 제공되면(예: `uv pip install https://...`) pip은 `--only-binary`를 강제하지 _않으며_,
그러한 모든 패키지의 소스 배포판을 빌드합니다.

반면 uv는 직접 URL 의존성에도 `--only-binary`를 _강제하지만_, 한 가지 예외가 있습니다.
`uv pip install https://... --only-binary flask`에서 uv가 패키지 이름을 미리 추론할 수 없으면 주어진 URL의 소스
배포판을 _빌드합니다_. 이런 경우 메타데이터를 빌드하지 않고는 그 패키지가 "허용"되는지 판단할 수 없기 때문입니다.

pip과 uv 모두 `--only-binary`를 제공하더라도 편집 가능 요구 사항을 빌드하고 설치하는 것을 허용합니다. 예를 들어
`uv pip install -e . --only-binary :all:`은 허용됩니다.

## `--no-binary` 강제

`--no-binary` 인자는 설치를 소스 배포판으로 제한하는 데 사용됩니다. `--no-binary`를 제공하면 uv는 미리 빌드된 바이너리
배포판의 설치를 거부하지만, 로컬 캐시에 이미 있는 바이너리 배포판은 _재사용합니다_.

또한 pip과 달리 uv의 리졸버는 `--no-binary`를 제공하더라도 미리 빌드된 바이너리 배포판에서 메타데이터를 읽습니다.

## `manylinux_compatible` 강제

[PEP 600](https://peps.python.org/pep-0600/#package-installers)은 Python 배포자가 표준 라이브러리 모듈
`_manylinux`에 `manylinux_compatible` 함수를 정의하여 `manylinux` 호환성에서 제외될 수 있는 메커니즘을 설명합니다.

uv는 `manylinux_compatible`을 따르지만, 현재 glibc 버전에 대해서만 테스트하고 `manylinux_compatible`의 반환값을
전역으로 적용합니다.

다시 말해 `manylinux_compatible`이 `True`를 반환하면 uv는 시스템을 `manylinux`와 호환되는 것으로 취급하고, `False`를
반환하면 `manylinux`와 호환되지 않는 것으로 취급합니다. 모든 glibc 버전에 대해 `manylinux_compatible`을 호출하지는
않습니다.

이 방식은 명세를 완전히 구현한 것은 아니지만, [`no-manylinux`](https://pypi.org/project/no-manylinux/)처럼
일괄적으로 적용하는 일반적인 `manylinux_compatible` 구현과 호환됩니다:

```python
from __future__ import annotations

manylinux1_compatible = False
manylinux2010_compatible = False
manylinux2014_compatible = False


def manylinux_compatible(*_, **__):  # PEP 600
    return False
```

## 바이트코드 컴파일

`pip`과 달리 uv는 기본적으로 설치 중에 `.py` 파일을 `.pyc` 파일로 컴파일하지 않습니다(즉, uv는 `__pycache__`
디렉터리를 만들거나 채우지 않습니다). 설치 중에 바이트코드 컴파일을 활성화하려면 `uv pip install`이나
`uv pip sync`에 `--compile-bytecode` 플래그를 전달하거나 `UV_COMPILE_BYTECODE` 환경 변수를 `1`로 설정하세요.

워크플로에 따라 바이트코드 컴파일을 건너뛰는 것이 바람직하지 않을 수 있습니다. 예를 들어
[Docker 빌드](../guides/integration/docker.md)에서는 (빌드 시간이 늘어나는 대신) 시작 시간을 개선하기 위해 바이트코드
컴파일을 활성화하는 것을 권장합니다.

바이트코드 컴파일은 Python 인터프리터가 내는 여러 경고를 억제하므로, 드문 경우 uv로 설치한 Python 코드를 실행할 때
`pip`을 사용할 때는 나타나지 않던 `SyntaxWarning`이나 `DeprecationWarning` 메시지를 볼 수 있습니다. 이는 유효한
경고이지만 보통 바이트코드 컴파일 과정에서 숨겨지며, 무시하거나, 업스트림에서 수정하거나, uv에서 바이트코드 컴파일을
활성화하여 마찬가지로 억제할 수 있습니다.

## 엄격성과 명세 강제

uv는 `pip`보다 엄격한 경향이 있으며, `pip`이라면 설치했을 패키지를 거부하는 경우가 많습니다. 예를 들어 uv는 유효하지 않은
URL 프래그먼트가 있는 HTML 인덱스를 거부하지만([PEP 503](https://peps.python.org/pep-0503/) 참조), `pip`은 그러한
프래그먼트를 무시합니다.

어떤 경우에는 명세 준수에 특정한 문제가 있다고 알려진 인기 패키지에 대해 uv가 관대한 동작을 구현합니다.

`pip`이라면 설치했을 패키지를 uv가 명세 위반으로 거부한다면, 가장 좋은 방법은 먼저 패키지의 더 새로운 버전을 설치해
보는 것입니다. 그래도 실패하면 패키지 유지 관리자에게 문제를 보고하세요.

## `pip` 명령줄 옵션과 하위 명령

uv는 `pip`의 명령줄 옵션과 하위 명령 전체를 지원하지는 않지만 많은 부분을 지원합니다.

누락된 옵션과 하위 명령은 사용자의 요구와 구현의 복잡성에 따라 우선순위가 정해지며, 보통 개별 이슈로 추적됩니다. 예:

- [`--trusted-host`](https://github.com/astral-sh/uv/issues/1339)
- [`--user`](https://github.com/astral-sh/uv/issues/2077)

누락된 옵션이나 하위 명령을 발견하면 이슈 트래커를 검색하여 이미 보고되었는지 확인하고, 보고되지 않았다면 새 이슈를 여는
것을 고려하세요. 기존 이슈에 추천을 눌러 관심을 표현해도 좋습니다.

## 레지스트리 인증

uv는 `--keyring-provider`에 대해 `pip`의 `auto`나 `import` 옵션을 지원하지 않습니다. 현재는 `subprocess` 옵션만
지원됩니다.

`pip`과 달리 uv는 기본적으로 keyring 인증을 활성화하지 않습니다.

uv는 서버가 HTTP 401을 반환하기 전에, 요청과 함께 제공되거나 해당 URL에 대해 캐시된 자격 증명을 사용할 수 있습니다. 자격
증명 조회를 규정하는 규칙은
[자격 증명 제공자](../concepts/indexes.md#using-credential-providers)를 참조하세요.

## `egg` 지원

uv는 `pip`에서 레거시이거나 사용 중단된 것으로 간주되는 기능을 지원하지 않습니다. 예를 들어 `.egg` 방식의 배포판을
지원하지 않습니다.

하지만 uv는 (1) (Docker 이미지와 Conda 환경에서 가끔 발견되는) `.egg-info` 방식의 배포판과 (2) 레거시 편집 가능
`.egg-link` 방식의 배포판을 부분적으로 지원합니다.

구체적으로 uv는 새 `.egg-info` 또는 `.egg-link` 방식의 배포판을 설치하는 것은 지원하지 않지만, 해결할 때 그러한 기존
배포판을 따르고, `uv pip list`와 `uv pip freeze`로 나열하고, `uv pip uninstall`로 제거합니다.

## 빌드 제약 조건

`--constraint`(또는 `UV_CONSTRAINT`)로 제약 조건을 제공하면, uv는 (소스 배포판을 빌드하기 위해) 빌드 의존성을 해결할
때 그 제약 조건을 적용하지 _않습니다_. 대신 빌드 제약 조건은 전용 `--build-constraint`(또는
`UV_BUILD_CONSTRAINT`) 설정으로 제공해야 합니다.

반면 pip은 `PIP_CONSTRAINT`로 지정한 제약 조건은 빌드 의존성에 적용하지만, 명령줄에서 `--constraint`로 제공한 것은
적용하지 않습니다.

예를 들어 `setuptools`에 대한 빌드 의존성이 있는 모든 패키지를 빌드할 때 `setuptools 60.0.0`이 사용되도록 하려면
`--constraint`가 아니라 `--build-constraint`를 사용하세요.

## `pip compile` 기본값

`pip compile`과 `pip-tools`의 기본 동작에는 작지만 주목할 만한 차이가 몇 가지 있습니다.

기본적으로 uv는 컴파일된 요구 사항을 출력 파일에 쓰지 않습니다. 대신 사용자가 `-o`나 `--output-file` 옵션으로 출력
파일을 명시적으로 지정해야 합니다.

기본적으로 uv는 컴파일된 요구 사항을 출력할 때 extra를 제거합니다. 다시 말해 uv의 기본값은 `--strip-extras`이고
`pip-compile`의 기본값은 `--no-strip-extras`입니다. `pip-compile`은 다음 메이저 릴리스(v8.0.0)에서 이 기본값을 바꿀
예정이며, 그때부터 두 도구의 기본값은 모두 `--strip-extras`가 됩니다. uv에서 extra를 유지하려면 `uv pip compile`에
`--no-strip-extras` 플래그를 전달하세요.

기본적으로 uv는 출력 파일에 인덱스 URL을 쓰지 않지만, `pip-compile`은 기본값(PyPI)과 일치하지 않는 `--index-url`이나
`--extra-index-url`을 모두 출력합니다. 출력 파일에 인덱스 URL을 포함하려면 `uv pip compile`에 `--emit-index-url`
플래그를 전달하세요. `pip-compile`과 달리 uv는 `--emit-index-url`을 전달하면 기본 인덱스 URL을 포함한 모든 인덱스
URL을 포함합니다.

## `requires-python` 상한

의존성의 `requires-python` 범위를 평가할 때 uv는 하한만 고려하고 상한은 완전히 무시합니다. 예를 들어 `>=3.8, <4`는
`>=3.8`로 취급됩니다. `requires-python`의 상한을 따르면, 예를 들어 리졸버가 상한을 생략한 첫 번째 게시 버전까지
되돌아가므로 형식적으로는 올바르지만 실질적으로는 잘못된 해결이 되는 경우가
많습니다([`Requires-Python` 상한](https://discuss.python.org/t/requires-python-upper-limits/12663) 참조).

## `requires-python` 지정자

`requires-python` 지정자에 대해 Python 버전을 평가할 때, uv는 후보 버전을 메이저, 마이너, 패치 구성 요소까지만
남기고 사전 릴리스와 사후 릴리스 식별자 등은 무시합니다.

예를 들어 `requires-python: >=3.13`을 선언한 프로젝트는 Python 3.13.0b1을 받아들입니다. 3.13.0b1은 엄밀히 말해
3.13보다 크지 않지만, 사전 릴리스 식별자를 생략하면 3.13 이상이 됩니다.

이는 [PEP 440](https://peps.python.org/pep-0440/)을 엄격하게 준수하는 것은 아니지만
[pip](https://github.com/pypa/pip/blob/24.1.1/src/pip/_internal/resolution/resolvelib/candidates.py#L540)과는
_일치합니다_.

## 패키지 우선순위

요구 사항 집합이 주어졌을 때 보통 가능한 해가 많으며, 리졸버는 그중에서 선택해야 합니다. uv의 리졸버와 pip의 리졸버는
패키지 우선순위 집합이 다릅니다. 두 리졸버 모두 사용자가 제공한 순서를 우선순위 중 하나로 사용하지만, pip에는 uv에 없는
추가 [우선순위](https://pip.pypa.io/en/stable/topics/more-dependency-resolution/#the-resolver-algorithm)가
있습니다. 따라서 uv는 pip보다 사용자 순서의 변경에 영향을 받을 가능성이 더 큽니다.

예를 들어 `uv pip install foo bar`는 `bar`보다 `foo`의 더 새로운 버전을 우선하므로 `uv pip install bar foo`와 다른
해결이 나올 수 있습니다. 마찬가지로 이 동작은 `uv pip compile`의 입력 파일에 있는 요구 사항의 순서에도 적용됩니다.

## wheel 파일 이름과 메타데이터 검증

기본적으로 uv는 파일 이름이 파일 안의 wheel 메타데이터와 일치하지 않는 wheel을 거부합니다. 예를 들어 이름이
`foo-1.0.0-py3-none-any.whl`이지만 버전이 `1.0.1`이라는 메타데이터를 담고 있는 wheel은 uv에서는 거부되지만 pip에서는
받아들여집니다.

uv가 그러한 wheel을 강제로 받아들이게 하려면 환경에 `UV_SKIP_WHEEL_FILENAME_CHECK=1`을 설정하세요.

## 패키지 이름 정규화

기본적으로 uv는 패키지 이름을
[PEP 503을 준수하는 형식](https://packaging.python.org/en/latest/specifications/name-normalization/#name-normalization)에
맞게 정규화하고, 모든 출력에서 정규화된 이름을 사용합니다. 이는 레지스트리에 게시된 패키지 이름을 그대로 유지하는 경향이
있는 pip과 다릅니다.

예를 들어 `uv pip list`는 정규화된 패키지 이름(예: `docstring-parser`)을 표시하지만, `pip list`는 정규화되지 않은
패키지 이름(예: `docstring_parser`)을 표시합니다:

```shell
(venv) $ diff --side-by-side  <(pip list) <(uv pip list)
Package          Version					Package          Version
---------------- -------					---------------- -------
docstring_parser 0.16					      |	docstring-parser 0.16
jaraco.classes   3.4.0					      |	jaraco-classes   3.4.0
more-itertools   10.7.0				    		more-itertools   10.7.0
pip              25.1					    	pip              25.1
PyMuPDFb         1.24.10				      |	pymupdfb         1.24.10
PyPDF2           3.0.1					      |	pypdf2           3.0.1
```
