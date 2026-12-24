<!-- 원문: https://pip.pypa.io/en/stable/reference/build-system.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 빌드 시스템 인터페이스

설치 가능한 패키지 소스 배포판을 다룰 때 pip은 패키지의 빌드 과정을 직접 처리하지 않습니다. 이 책임은 “빌드 백엔드”(“빌드 시스템”이라고도 함)에 위임됩니다. 즉 pip에는 이러한 빌드 백엔드와 상호작용할 인터페이스가 필요합니다.

최신 Python 패키지에는 [**PEP 518**](https://peps.python.org/pep-0518/)에서 처음 도입되고 이후 [**PEP 517**](https://peps.python.org/pep-0517/), [**PEP 621**](https://peps.python.org/pep-0621/), [**PEP 660**](https://peps.python.org/pep-0660/)에서 확장된 `pyproject.toml` 파일이 포함될 수 있습니다. 이 파일에는 pip이 패키지를 빌드하는 데 사용하는 빌드 시스템 요구 사항과 정보가 들어 있습니다.

## 빌드 과정

패키지를 빌드하는 전체 과정은 다음과 같습니다.

- 격리된 빌드 환경을 만듭니다.
- 빌드 환경에 빌드 의존성을 채웁니다.
- 필요하고 가능하다면 패키지의 메타데이터를 생성합니다.
- 패키지의 휠을 생성합니다.

그런 다음 필요하면 이 휠을 사용하여 설치를 수행할 수 있습니다.

### 빌드 격리

이 인터페이스를 사용하여 패키지를 빌드할 때 pip은 *격리된 환경* 을 사용합니다. 즉, pip은 빌드 시점의 Python 의존성을 임시 디렉터리에 설치하고, 빌드 명령을 위해 이 디렉터리를 `sys.path`에 추가합니다. 이를 통해 빌드 요구 사항이 사용자의 런타임 환경과 독립적으로 처리됩니다.

예를 들어 빌드에 이전 버전의 setuptools가 필요한 프로젝트는 사용자가 더 새로운 버전을 설치해 두었더라도 (그리고 그 버전을 몰래 교체하지 않고도) 설치할 수 있습니다.

### 빌드 시점 의존성

[**PEP 518**](https://peps.python.org/pep-0518/)에서 도입된 `pyproject.toml` 파일의 `build-system.requires` 키는 패키지의 빌드 시점 의존성에 대한 요구 사항 지정자 목록입니다.

```toml
[build-system]
requires = ["setuptools ~= 58.0", "cython ~= 0.29.0"]
```

빌드 백엔드가 [**PEP 517**](https://peps.python.org/pep-0517/)의 `get_requires_for_build_wheel` 훅을 사용하여 동적으로 계산된 빌드 의존성을 제공할 수도 있습니다. pip이 이 훅을 호출하며, 훅이 설명하는 의존성도 빌드 환경에 설치됩니다. 예를 들어 최신 버전의 setuptools는 이 훅을 통해 `setup_requires`의 내용을 pip에 노출합니다.

빌드 시점 요구 사항 지정자는 [**PEP 508**](https://peps.python.org/pep-0508/)을 따르므로 URL로 패키지를 참조할 수 있습니다. 예:

```toml
[build-system]
requires = ["setuptools @ git+https://github.com/pypa/setuptools.git@main"]
```

### 메타데이터 생성

버전 19.0에 추가.

빌드 환경이 만들어지고 빌드 시점 의존성이 채워지면, `pip`은 보통 패키지에 대한 메타데이터(이름, 버전, 의존성 등)가 필요합니다.

빌드 백엔드가 [**PEP 517**](https://peps.python.org/pep-0517/)의 `prepare_metadata_for_build_wheel` 훅을 제공하면 이를 사용하여 패키지의 메타데이터를 생성합니다. 그렇지 않으면 (아래 설명과 같이) 휠을 생성하고 그 휠에 포함된 메타데이터를 사용합니다.

### 휠 생성

버전 19.0에 추가.

휠을 생성하기 위해 pip은 빌드 백엔드가 제공해야 하는 [**PEP 517**](https://peps.python.org/pep-0517/) `build_wheel` 훅을 사용합니다. 빌드 백엔드는 휠을 생성하며, 이 과정에서 C/C++(또는 다른 언어)로 작성된 확장 코드를 컴파일할 수 있습니다.

이 메커니즘으로 생성된 휠은 재사용을 위해 [캐시](../topics/caching.md#wheel-caching)되어 이후 설치 속도를 높일 수 있습니다.

### 편집 가능한 설치

버전 21.3에 추가.

편집 가능한 설치를 수행하기 위해 pip은 빌드 백엔드가 제공해야 하는 [**PEP 660**](https://peps.python.org/pep-0660/) `build_wheel_for_editable` 훅을 사용합니다. 이 메커니즘으로 생성된 휠은 캐시되지 않습니다.

### 백엔드 구성

빌드 백엔드는 빌드가 처리되는 방식을 변경할 수 있는 구성 설정을 받을 수 있습니다. 이러한 설정은 일련의 `key=value` 쌍 형태입니다. 사용자는 `--config-settings` 명령줄 옵션을 사용하여 구성 설정을 제공할 수 있습니다(여러 설정을 지정하기 위해 여러 번 제공할 수 있습니다).

제공한 구성 설정은 모든 백엔드 훅 호출에 전달됩니다.

`--config-settings` 명령줄 옵션(또는 동등한 환경 변수나 구성 파일 항목)으로 제공한 구성 설정은 pip 명령줄 인자로 명시적으로 제공한 요구 사항의 빌드에 전달됩니다. 의존성의 빌드나 요구 사항 파일에 제공된 요구 사항의 빌드에는 전달되지 않습니다.

## 빌드 출력

[**PEP 517**](https://peps.python.org/pep-0517/)에 설명된 대로 출력이 올바른 인코딩으로 되어 있는지 확인하는 것은 빌드 백엔드의 책임입니다.

### 빌드 백엔드 경고

pip은 백엔드의 `UserWarning`을 `BuildBackendWarning`으로 보고합니다. 이 경고는 로컬 소스 디렉터리를 빌드할 때 표시되며, sdist와 다른 소스에서 발생한 경고는 DEBUG 수준(`-vv`)으로 기록됩니다.

## 대체 동작

경고

다음 코드는 대체 동작을 설명할 뿐입니다. setuptools와 함께 사용할 `pyproject.toml`의 유효한 예시는 [setuptools 문서](https://setuptools.pypa.io/en/stable/userguide/quickstart.html#basic-use)를 참고하세요.

프로젝트에 `build-system` 섹션이 포함된 `pyproject.toml` 파일이 없고 `setup.py`가 있으면, 다음 백엔드 설정이 있는 것으로 간주합니다.

```toml
[build-system]
requires = ["setuptools>=40.8.0"]
build-backend = "setuptools.build_meta:__legacy__"
```

프로젝트에 `build-system` 섹션은 있지만 `build-backend`가 없으면 다음과 같습니다.

- `setuptools`를 빌드 요구 사항으로 포함해야 합니다. 사용 가능한 `setuptools` 버전이 충분히 최신이 아니면 오류를 보고합니다.
- `setuptools.build_meta:__legacy__` 빌드 백엔드가 사용됩니다.

## 빌드 격리 비활성화하기

`--no-build-isolation` 플래그를 사용하여 빌드 격리를 비활성화할 수 있습니다. 이 플래그가 전달되면 pip이 빌드 시점 의존성을 관리하지 않으므로, 이 플래그를 사용하는 사용자는 필요한 모든 빌드 시점 의존성이 설치되어 있는지 확인하는 것을 포함하여 빌드 환경을 적절히 관리할 책임이 있습니다.

## 변경 이력

버전 10.0에 추가.

이 기능은 점진적으로 도입되었으므로 여러 주목할 만한 변경과 개선이 있었습니다.

Setuptools 40.8.0은 `setup.py`를 직접 실행하는 것을 거의 그대로 모방하는 [**PEP 517**](https://peps.python.org/pep-0517/) 백엔드를 제공하는 첫 번째 setuptools 버전입니다.

버전 18.0에 추가: pip 18.0 이전의 pip은 휠에서 빌드 요구 사항을 설치하는 것만 지원하며, 환경 마커와 extras의 사용은 지원하지 않습니다(버전 지정자만 반영됩니다).

버전 18.1에 추가: pip 18.1 이전에는 `.pth` 파일을 사용하는 빌드 의존성이 제대로 지원되지 않습니다. 그 결과 Python 3.2 이하에서는 네임스페이스 패키지가 작동하지 않습니다.

버전 23.1에서 변경: 특정 상황에서 pip이 `setup.py install`을 호출할 수 있던 레거시 인터페이스는 위에서 설명한 대체 동작으로 바뀌면서 제거되었습니다.

버전 25.3에서 변경: 특정 상황에서 pip이 `setup.py build_wheel`이나 `setup.py develop`을 호출할 수 있던 레거시 인터페이스는 위에서 설명한 대체 동작으로 바뀌면서 제거되었습니다.
