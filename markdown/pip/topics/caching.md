<!-- 원문: https://pip.pypa.io/en/stable/topics/caching.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 캐싱

버전 6.0에 추가.

Pip은 중복 다운로드와 빌드에 드는 시간을 줄이도록 설계된 캐싱을 기본적으로 제공합니다.

## 무엇이 캐시되나요

### HTTP 응답

이 캐시는 웹 브라우저 캐시처럼 작동합니다.

HTTP 요청을 할 때 pip은 먼저 로컬 캐시를 확인하여 해당 요청에 대해 저장된, 만료되지 않은 적절한 응답이 있는지 판단합니다. 있으면 그 응답을 반환하고 내용을 다시 내려받지 않습니다.

저장된 응답이 있지만 만료되었다면, 캐시를 새로 고치기 위해 조건부 요청을 시도합니다. 그 결과 캐시된 항목을 그대로 사용하라고(그리고 만료 타이머를 새로 고치라고) pip에 알리는 빈 응답이 오거나, pip이 캐시에 저장할 수 있는 완전히 새로운 응답이 옵니다.

이 캐시는 네트워크 활동을 최소화하려고 하지만 네트워크 접근을 완전히 막지는 않습니다. PyPI에 접근하지 않는 로컬 설치 방법을 원한다면 [로컬 패키지에서 설치하기](../user_guide.md#installing-from-local-packages)를 참고하세요.

버전 23.3에서 변경: 이제 `http-v2`라는 디렉터리에 저장되는 새로운 캐시 형식을 사용합니다(이 디렉터리의 위치는 아래 참고). 이전에는 이 캐시가 메인 캐시 디렉터리의 `http`라는 디렉터리에 저장되었습니다. 새 버전의 `pip`으로 완전히 전환했다면 이전 디렉터리를 삭제해도 됩니다.

### 로컬에서 빌드한 휠

Pip은 가능하면 로컬 휠 캐시의 휠을 사용하려고 합니다.

즉, 특정 패키지 이름의 같은 버전에 대해 캐시된 휠이 있으면 pip은 프로젝트를 다시 빌드하는 대신 그 휠을 사용합니다.

소스 배포판에 대한 휠을 찾지 못하면 pip은 패키지의 빌드 시스템을 사용하여 휠을 빌드하려고 합니다. 빌드에 성공하면 이 휠이 캐시에 추가되고, 이후 같은 패키지 버전을 설치할 때 사용됩니다.

직접 경로로 pip에 제공한 소스 배포판에서 빌드한 휠(예: `pip install .`)은 같은 `pip` 실행 안에서는 재사용될 수 있지만 실행 간에 캐시되지는 않습니다.

버전 20.0에서 변경: 이제 pip은 변경 불가능한 Git 참조(즉, 커밋 해시)에서 빌드할 때 휠을 캐시합니다.

## 캐시는 어디에 저장되나요

조심

pip 캐시 내용의 정확한 파일 시스템 구조는 구현 세부 사항으로 간주되며, pip의 어떤 두 버전 사이에서도 바뀔 수 있습니다.

### `pip cache dir`

버전 20.1에 추가.

`pip cache dir`를 사용하여 pip이 현재 사용하도록 구성된 캐시 디렉터리를 확인할 수 있습니다.

### 기본 경로

LinuxMacOSWindows

```python
~/.cache/pip
```

Pip은 `XDG_CACHE_HOME`도 준수합니다.

```python
~/Library/Caches/pip
```

Pip은 `XDG_CACHE_HOME`도 준수합니다.

```python
%LocalAppData%\pip\Cache
```

버전 26.2에서 변경: Pip은 macOS에서도 `XDG_CACHE_HOME`을 준수합니다.

## 캐싱 피하기

Pip은 가능하면 항상 캐시를 사용하려고 하며, 기본적으로 올바르게 동작하도록 설계되었습니다.

경우에 따라 pip의 캐싱 동작이 바람직하지 않을 수 있습니다. 예를 들어 선택적 C 확장이 있고 C 확장을 빌드할 수 없을 때 순수 Python 휠을 생성하는 패키지가 있다면, 나중에 그 선택적 C 확장을 빌드할 수 있는 환경에서 호출하더라도 pip은 캐시된 휠을 사용합니다. 이는 pip이 빌드하려는 패키지와 일치하는 캐시된 휠을 발견하고, 패키지 인덱스에서 패키지를 빌드한 결과는 결정적이라고 가정하기 때문입니다.

이런 상황에 대처하는 권장 방법은 pip이 설치할 때 패키지를 자동으로 찾게 하지 않고 소스 배포판에서 직접 설치하는 것입니다. 소스 배포판에서 직접 설치하면 일치하는 캐시된 휠이 있는지와 관계없이 pip이 휠을 빌드합니다. 보통 다음과 같이 합니다.

LinuxMacOSWindows

```console
$ python -m pip download sampleproject==1.0.0 --no-binary :all:
$ python -m pip install sampleproject-1.0.0.tar.gz
```

```console
$ python -m pip download sampleproject==1.0.0 --no-binary :all:
$ python -m pip install sampleproject-1.0.0.tar.gz
```

```doscon
C:> py -m pip download sampleproject==1.0.0 --no-binary :all:
C:> py -m pip install sampleproject-1.0.0.tar.gz
```

[pip cache](../cli/pip_cache.md#pip-cache) 명령을 사용하여 문제가 되는 캐시된 휠을 제거하는 것도 좋습니다.

## 캐시 관리

[pip cache](../cli/pip_cache.md#pip-cache) 명령을 사용하여 pip의 캐시를 관리할 수 있습니다.

### 전체 개요

`pip cache info`는 전체 크기와 각 부분의 위치 등 pip 캐시 내용의 개요를 제공합니다.

### 단일 패키지 제거하기

`pip cache remove setuptools`는 pip의 캐시에서 setuptools와 관련된 모든 휠 파일을 제거합니다. 현재 HTTP 캐시 파일은 제거되지 않습니다.

### 캐시 제거하기

`pip cache purge`는 pip의 휠 캐시와 HTTP 캐시에서 모든 파일을 지웁니다.

### 캐시된 파일 나열하기

`pip cache list`는 pip 캐시의 모든 휠 파일을 나열합니다.

`pip cache list setuptools`는 pip 캐시에서 setuptools와 관련된 모든 휠 파일을 나열합니다.

## 캐싱 비활성화하기

`--no-cache-dir` 옵션을 전달하면 pip의 캐싱 동작이 비활성화됩니다.

하지만 더 높은 수준의 캐싱(예: 컨테이너 빌드의 계층화된 캐시)이 있지 않은 한 pip의 캐싱을 비활성화하지 **않는** 것이 좋습니다. 비활성화하면 (반복되는 작업과 패키지 빌드 때문에) pip이 상당히 느려지고 네트워크 사용량이 크게 늘어날 수 있습니다.
