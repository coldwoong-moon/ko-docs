<!-- 원문: https://docs.astral.sh/uv/pip/dependencies/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 의존성 선언하기

임시 설치로 환경을 수정하는 대신 정적 파일에 의존성을 선언하는 것이 모범 사례입니다. 의존성을 정의하면 이를
[고정](compile.md)하여 일관되고 재현 가능한 환경을 만들 수 있습니다.

## `pyproject.toml` 사용하기

`pyproject.toml` 파일은 프로젝트의 구성을 정의하는 Python 표준입니다.

`pyproject.toml` 파일에 프로젝트 의존성을 정의하려면 다음과 같이 합니다:

```toml title="pyproject.toml"
[project]
dependencies = [
  "httpx",
  "ruff>=0.3.0"
]
```

`pyproject.toml` 파일에 선택적 의존성을 정의하려면 다음과 같이 합니다:

```toml title="pyproject.toml"
[project.optional-dependencies]
cli = [
  "rich",
  "click",
]
```

각 키는 "extra"를 정의하며, `--extra`와 `--all-extras` 플래그나 `package[<extra>]` 구문으로 설치할 수 있습니다. 자세한
내용은 [패키지 설치](packages.md#installing-packages-from-files) 문서를 참조하세요.

`pyproject.toml`을 시작하는 방법은 공식
[`pyproject.toml` 가이드](https://packaging.python.org/en/latest/guides/writing-pyproject-toml/)를
참조하세요.

## `requirements.in` 사용하기

가벼운 [요구 사항 파일 형식](https://pip.pypa.io/en/stable/reference/requirements-file-format/)을 사용하여
프로젝트의 의존성을 선언하는 것도 일반적입니다. 각 요구 사항은 한 줄에 하나씩 정의합니다. 고정된 의존성에 사용하는
`requirements.txt`와 구분하기 위해 이 파일을 보통 `requirements.in`이라고 합니다.

`requirements.in` 파일에 의존성을 정의하려면 다음과 같이 합니다:

```requirements title="requirements.in"
httpx
ruff>=0.3.0
```

이 형식에서는 선택적 의존성 그룹이 지원되지 않습니다.
