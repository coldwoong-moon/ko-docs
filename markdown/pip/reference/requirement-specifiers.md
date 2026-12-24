<!-- 원문: https://pip.pypa.io/en/stable/reference/requirement-specifiers.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 요구 사항 지정자

Pip은 [요구 사항 지정자](https://packaging.python.org/en/latest/glossary/#term-Requirement-Specifier "(pypug에서)")를 사용하여 패키지 인덱스에서 설치하는 것을 지원합니다. 일반적으로 요구 사항 지정자는 프로젝트 이름과 그 뒤에 오는 선택적인 [버전 지정자](https://packaging.python.org/en/latest/glossary/#term-Version-Specifier "(pypug에서)")로 구성됩니다.

[**PEP 508**](https://peps.python.org/pep-0508/)에 요구 사항 형식의 전체 명세가 있습니다.

버전 6.0에 추가: 환경 마커 지원.

버전 19.1에 추가: 직접 URL 참조 형식 지원.

## 개요

요구 사항 지정자에는 두 가지 형식이 있습니다.

- 이름 기반. 다음으로 구성됩니다.

  - 패키지 이름(예: `requests`)
  - 선택적으로, 선택적 의존성을 설치하는 역할을 하는 “extras”의 집합(예: `security`)
  - 선택적으로, 패키지 버전에 적용할 제약
  - 선택적으로, 환경 마커
- URL 기반. 다음으로 구성됩니다.

  - 패키지 이름(예: `requests`)
  - 선택적으로, 선택적 의존성을 설치하는 역할을 하는 “extras”의 집합(예: `security`)
  - 패키지의 URL
  - 선택적으로, 환경 마커

## 예시

이름 기반 요구 사항 지정자의 몇 가지 예시입니다.

```python
SomeProject
SomeProject == 1.3
SomeProject >= 1.2, < 2.0
SomeProject[foo, bar]
SomeProject ~= 1.4.2
SomeProject == 5.4 ; python_version < '3.8'
SomeProject ; sys_platform == 'win32'
requests [security] >= 2.8.1, == 2.8.* ; python_version < "2.7"
```

참고

셸에서 `>`, `<`를 사용하거나 환경 마커를 사용할 때는 지정자를 따옴표로 감싸세요.

요구 사항 파일에서는 따옴표를 사용하지 *마세요*. 예외는 하나뿐입니다. (2015년 5월의) pip v7.0과 v7.0.1에서는 요구 사항 파일에서 환경 마커가 포함된 지정자를 따옴표로 감싸야 했습니다.

URL 기반 요구 사항 지정자의 몇 가지 예시입니다.

```text
pip @ https://github.com/pypa/pip/archive/22.0.2.zip
requests [security] @ https://github.com/psf/requests/archive/refs/heads/main.zip ; python_version >= "3.11"
```

## 자기 참조 extras

버전 21.2에 추가: 자기 참조 extras 지원.

패키지는 다른 extras와 함께 자기 자신을 참조하는 선택적 의존성을 정의할 수 있습니다. 이는 기존의 여러 extras를 결합한 편의용 extras를 만들 때 유용합니다.

예를 들어 `pyproject.toml`에 다음과 같이 정의할 수 있습니다.

```toml
[project]
name = "SomeProject"

[project.optional-dependencies]
test = ["pytest", "pytest-cov"]
format = ["ruff"]
docs = ["sphinx"]
dev = ["SomeProject[test]", "SomeProject[format]"]  # separate form
all = ["SomeProject[test, format, docs]"]  # combined form
```

`SomeProject[all]`을 설치하면 `pytest`, `pytest-cov`, `ruff`, `sphinx`가 설치됩니다.
