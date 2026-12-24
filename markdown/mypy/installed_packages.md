<!-- 원문: https://mypy.readthedocs.io/en/stable/installed_packages.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 설치된 패키지 사용하기

pip로 설치한 패키지는 타입 검사를 지원한다고 선언할 수 있습니다. 예를 들어 [aiohttp](https://docs.aiohttp.org/en/stable/) 패키지는 타입 검사를 기본으로 지원합니다.

패키지는 라이브러리의 스텁을 제공할 수도 있습니다. 예를 들어 `types-requests`는 [requests](https://requests.readthedocs.io/en/master/) 패키지의 스텁을 제공하는 스텁 전용 패키지입니다. 스텁 패키지는 보통 Python 라이브러리 스텁의 공유 저장소인 [typeshed](https://github.com/python/typeshed) 에서 게시되며, 이름은 `types-<library>` 형태입니다. 많은 스텁 패키지는 해당 패키지의 원래 유지 관리자가 관리하지 않는다는 점에 유의하세요.

아래 절에서는 mypy가 이런 패키지를 사용하는 방법과 이런 패키지를 만드는 방법을 설명합니다.

참고

[**PEP 561**](https://peps.python.org/pep-0561/)은 패키지가 타입 검사를 지원한다고 선언하는 방법을 규정합니다.

참고

스텁 패키지의 새 버전은 이전 mypy 버전은 물론 꽤 최근의 mypy 버전도 지원하지 않는 타입 시스템 기능을 사용하는 경우가 많습니다. (예를 들어 `requirements.txt`를 사용하여) 이전 버전의 mypy로 고정한다면, 모든 스텁 패키지 의존성의 버전도 고정하는 것을 권장합니다.

참고

mypy 0.900부터는 대부분의 서드 파티 패키지 스텁을 명시적으로 설치해야 합니다. 이로써 mypy와 스텁의 버전 관리가 분리되어, mypy를 업데이트하지 않고도 스텁을 업데이트할 수 있습니다. 또한 원래 mypy에 포함되지 않았던 스텁도 설치할 수 있습니다. 이전 mypy 버전에는 서드 파티 패키지의 고정된 스텁 집합이 포함되어 있었습니다.

## mypy에서 설치된 패키지 사용하기 (PEP 561)

보통 mypy는 타입 검사를 지원하거나 스텁을 제공하는 설치된 패키지를 자동으로 찾아 사용합니다. 그러려면 mypy를 실행하는 데 사용하는 Python 환경에 패키지를 설치해야 합니다. 아직 타입 검사를 지원하지 않는 패키지가 많으므로, 보통 `types-<library>`라는 이름의 별도 스텁 패키지도 설치해야 할 수 있습니다. (타입 검사를 지원하지 않고 스텁도 없는 라이브러리를 다루는 방법은 [누락된 임포트](running_mypy.md#fix-missing-imports)를 참고하세요.)

타입이 있는 패키지를 다른 Python 설치나 환경에 설치했다면 mypy가 자동으로 찾지 못합니다. 한 가지 방법은 mypy를 설치한 환경에 그 패키지를 하나 더 설치하는 것입니다. 또는 [`--python-executable`](command_line.md#cmdoption-mypy-python-executable) 플래그로 다른 환경의 Python 실행 파일을 가리킬 수 있습니다. 그러면 mypy가 그 Python 실행 파일용으로 설치된 패키지를 찾습니다.

mypy는 zip 임포트나 사용자 정의 임포트 훅 같은 더 고급 임포트 기능은 지원하지 않는다는 점에 유의하세요.

타입 정보를 제공하는 설치된 패키지를 전혀 사용하고 싶지 않다면 [`--no-site-packages`](command_line.md#cmdoption-mypy-no-site-packages) 플래그를 사용하여 설치된 패키지 검색을 비활성화하세요.

스텁 전용 패키지는 `MYPYPATH`와 함께 사용할 수 없다는 점에 유의하세요. mypy가 패키지를 찾게 하려면 설치해야 합니다. `foo` 패키지의 경우 스텁 전용 패키지의 이름(`foo-stubs`)은 올바른 패키지 이름이 아니므로, 설치되어 있지 않으면 mypy가 찾지 못합니다(자세한 내용은 [**PEP 561: Stub-only Packages**](https://peps.python.org/pep-0561/#stub-only-packages) 참고).

## PEP 561 호환 패키지 만들기

참고

PyPI에서 패키지를 유지 관리하거나 기존 PyPI 패키지의 타입 정보를 게시하려는 것이 아니라면 일반적으로 이 절은 무시해도 됩니다.

[**PEP 561**](https://peps.python.org/pep-0561/)은 타입 정보를 배포하는 세 가지 주요 방법을 기술합니다.

1. 패키지의 Python 구현에 인라인 타입 어노테이션이 있습니다.
2. 패키지가 Python 구현과 함께 타입 정보가 담긴 [스텁 파일](stubs.md#stub-files)을 제공합니다.
3. 패키지가 다른 패키지의 타입 정보를 스텁 파일로 별도로 제공합니다(“스텁 전용 패키지”라고도 합니다).

기존 라이브러리의 스텁 전용 패키지를 만들고 싶다면 [typeshed](https://github.com/python/typeshed) 저장소에 스텁을 기여하는 것이 가장 간단합니다. 그러면 스텁 패키지가 PyPI에 자동으로 업로드됩니다.

타입 검사에서 내부용이나 외부용으로 사용할 라이브러리 패키지를 직접 패키지 저장소(예: PyPI)에 게시하려면, 코드의 타입 주석이나 어노테이션으로 타입 정보를 제공하는 패키지는 패키지 디렉터리에 `py.typed` 파일을 두어야 합니다. 예를 들어 전형적인 디렉터리 구조는 다음과 같습니다.

```text
pyproject.toml
package_a/
    __init__.py
    lib.py
    py.typed
```

일부 패키지에는 스텁 파일과 런타임 파일이 섞여 있습니다. 이런 패키지에도 `py.typed` 파일이 필요합니다. 예는 다음과 같습니다.

```text
pyproject.toml
package_b/
    __init__.py
    lib.py
    lib.pyi
    py.typed
```

이 예제에는 `lib.py`와 스텁 파일 `lib.pyi`가 모두 있습니다. 런타임에 Python 인터프리터는 `lib.py`를 사용하지만 mypy는 대신 `lib.pyi`를 사용합니다.

패키지가 스텁 전용(런타임에 임포트되지 않음)이라면, 패키지 이름은 런타임 패키지 이름으로 시작하고 `-stubs`로 끝나야 합니다. 스텁 전용 패키지에는 `py.typed` 파일이 필요하지 않습니다. 예를 들어 `package_c`의 스텁이 있다면 다음과 같이 할 수 있습니다.

```text
pyproject.toml
package_c-stubs/
    __init__.pyi
    lib.pyi
```

패키징 도구가 충분히 최신이라면(예: `setuptools>=69`) 위 지침만으로 빌드된 휠에 알맞은 파일이 들어갑니다. 그러나 `sdist`(`.tar.gz` 아카이브)에도 포함되도록 하려면 `MANIFEST.in`의 포함 규칙도 수정해야 할 수 있습니다.

```text
global-include *.pyi
global-include *.typed
```
