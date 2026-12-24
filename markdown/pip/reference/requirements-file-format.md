<!-- 원문: https://pip.pypa.io/en/stable/reference/requirements-file-format.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 요구 사항 파일 형식

요구 사항 파일은 [pip install](../cli/pip_install.md#pip-install)을 사용할 때 pip이 설치할 항목의 목록 역할을 합니다. 이 형식을 사용하는 파일은 보통 `requirements.txt`라는 이름을 사용하므로 흔히 “pip requirements.txt 파일”이라고 부릅니다(반드시 그 이름이어야 하는 것은 아닙니다).

참고

요구 사항 파일 형식은 pip의 여러 내부 세부 사항(예: pip의 명령줄 옵션)과 밀접하게 연결되어 있습니다. 기본 형식은 비교적 안정적이고 이식성이 있지만, 여기에 설명된 전체 구문은 pip에서만 사용하기 위한 것이므로 다른 도구에서 자체 목적으로 사용하기 전에 이 점을 고려해야 합니다.

## 예시

```python
# This is a comment, to show how #-prefixed lines are ignored.
# It is possible to specify requirements as plain names.
pytest
pytest-cov
beautifulsoup4

# The syntax supported here is the same as that of requirement specifiers.
docopt == 0.6.1
requests [security] >= 2.8.1, == 2.8.* ; python_version < "2.7"
urllib3 @ https://github.com/urllib3/urllib3/archive/refs/tags/1.26.8.zip

# It is possible to refer to other requirement files or constraints files.
-r other-requirements.txt
-c constraints.txt

# It is possible to refer to specific local distribution paths.
./downloads/numpy-1.9.2-cp34-none-win32.whl

# It is possible to refer to URLs.
http://wxpython.org/Phoenix/snapshot-builds/wxPython_Phoenix-3.0.3.dev1820+49a8884-cp34-none-win_amd64.whl
```

## 구조

요구 사항 파일의 각 줄은 설치할 항목이나 [pip install](../cli/pip_install.md#pip-install)의 인자를 나타냅니다. 다음 형식이 지원됩니다.

- `[[--option]...]`
- `<requirement specifier>`
- `<archive url/path>`
- `[-e] <local project path>`
- `[-e] <vcs project url>`

요구 사항 지정자에 대한 자세한 내용은 [요구 사항 지정자](requirement-specifiers.md#requirement-specifiers)를 참고하세요. 이러한 모든 형식의 예시는 [예시](../cli/pip_install.md#pip-install-examples)를 참고하세요.

### 인코딩

[**PEP 263**](https://peps.python.org/pep-0263/) 스타일의 주석(예: `# -*- coding: <encoding name> -*-`)으로 다른 인코딩을 지정하지 않는 한, 요구 사항 파일의 기본 인코딩은 `UTF-8`입니다.

### 줄 이어 쓰기

이스케이프되지 않은 `\`로 끝나는 줄은 이어지는 줄로 취급되며, 그 뒤의 줄 바꿈은 사실상 무시됩니다.

### 주석

`#`으로 시작하는 줄은 주석으로 취급되어 무시됩니다. 공백 뒤에 `#`이 오면 `#`과 그 줄의 나머지 부분이 주석으로 취급됩니다.

주석은 줄 이어 쓰기를 처리한 *후에* 제거됩니다.

## 지원되는 옵션

요구 사항 파일은 아래에 나열된 특정 pip install 옵션만 지원합니다.

### 전역 옵션

다음 옵션은 `pip install` 실행 *전체* 에 영향을 주며, 각각 별도의 줄에 지정해야 합니다.

- [-i, --index-url](../cli/pip_install.md#install-index-url)
- [--extra-index-url](../cli/pip_install.md#install-extra-index-url)
- [--no-index](../cli/pip_install.md#install-no-index)
- [-c, --constraint](../cli/pip_install.md#install-constraint)
- [-r, --requirement](../cli/pip_install.md#install-requirement)
- [-e, --editable](../cli/pip_install.md#install-editable)
- [-f, --find-links](../cli/pip_install.md#install-find-links)
- [--no-binary](../cli/pip_install.md#install-no-binary)
- [--only-binary](../cli/pip_install.md#install-only-binary)
- [--prefer-binary](../cli/pip_install.md#install-prefer-binary)
- [--require-hashes](../cli/pip_install.md#install-require-hashes)
- [--no-require-hashes](../cli/pip_install.md#install-no-require-hashes)
- [--pre](../cli/pip_install.md#install-pre)
- [--all-releases](../cli/pip_install.md#install-all-releases)
- [--only-final](../cli/pip_install.md#install-only-final)
- [--trusted-host](../cli/pip.md#trusted-host)
- [--use-feature](../cli/pip.md#use-feature)

예시

[--pre](../cli/pip_install.md#install-pre), [--no-index](../cli/pip_install.md#install-no-index)와 두 개의 [--find-links](../cli/pip_install.md#install-find-links) 위치를 지정하려면 다음과 같이 합니다.

```python
--pre
--no-index
--find-links /my/local/archives
--find-links http://some.archives.com/archives
```

### 요구 사항별 옵션

버전 7.0에 추가.

개별 요구 사항에 적용할 수 있는 옵션은 다음과 같습니다.

- [--config-settings](../cli/pip_install.md#install-config-settings)
- `--hash`([해시 검사 모드](../topics/secure-installs.md#hash-checking-mode)용)

## 다른 요구 사항 파일 참조하기

원한다면 다음과 같이 다른 요구 사항 파일을 참조할 수 있습니다.

```python
-r more_requirements.txt
```

다음과 같이 [제약 파일](../user_guide.md#constraints-files)을 참조할 수도 있습니다.

```python
-c some_constraints.txt
```

## 환경 변수 사용하기

버전 10.0에 추가.

Pip은 요구 사항 파일 안에서 환경 변수를 사용하는 것을 지원합니다.

다음 예시와 같이 대문자 이름을 중괄호로 감싸는 POSIX 형식의 변수 이름을 사용해야 합니다: `${API_TOKEN}`. Pip은 런타임에 호스트 시스템에 정의된 해당 환경 변수를 찾으려고 시도합니다.

참고

`$VARIABLE`이나 `%VARIABLE%` 같은 다른 변수 확장 구문은 지원하지 않습니다.

이제 민감한 데이터(토큰, 키 등)를 환경 변수에 저장하고 요구 사항에는 변수 이름만 지정하여, pip이 런타임에 값을 조회하게 할 수 있습니다. 이 접근 방식은 흔히 사용되는 [12-factor 구성 패턴](https://12factor.net/config)과 일치합니다.
