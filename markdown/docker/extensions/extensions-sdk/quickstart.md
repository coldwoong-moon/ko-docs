<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/quickstart/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빠른 시작

이 가이드를 따라 기본적인 Docker 확장 만들기를 시작하세요. 빠른 시작 가이드는 보일러플레이트 파일을 자동으로 생성합니다.

## 사전 요구 사항

- [Docker Desktop](https://docs.docker.com/desktop/release-notes/)
- [NodeJS](https://nodejs.org/)
- [Go](https://go.dev/dl/)

!!! note "Note"

    NodeJS와 Go는 빠른 시작 가이드를 따라 확장을 만들 때만 필요합니다. 이 가이드는 `docker extension init` 명령을 사용해 보일러플레이트 파일을 자동으로 생성합니다. 이 명령은 ReactJS와 Go 애플리케이션 기반의 템플릿을 사용합니다.

Docker Desktop 설정에서 개발 중인 확장을 설치할 수 있는지 확인하세요. Docker Desktop 설정의 **Extensions** 탭으로 이동해 **Allow only extensions distributed through the Docker Marketplace**를 선택 해제해야 할 수도 있습니다.

## 1단계: 디렉터리 설정하기

디렉터리를 설정하려면 `init` 하위 명령을 사용하고 확장 이름을 지정하세요.

```console
$ docker extension init <my-extension>
```

이 명령은 확장 이름, 설명, Hub 저장소 이름 등 확장에 대한 일련의 질문을 합니다. CLI는 이를 바탕으로 시작하는 데 필요한 보일러플레이트 파일 세트를 생성합니다. 보일러플레이트 파일은 `my-extension` 디렉터리에 저장됩니다.

자동으로 생성된 확장에는 다음이 포함됩니다.

- 소켓에서 수신 대기하는 `backend` 폴더의 Go 백엔드 서비스. JSON 페이로드를 반환하는 `/hello` 엔드포인트가 하나 있습니다.
- 백엔드를 호출하고 백엔드의 응답을 출력할 수 있는 `frontend` 폴더의 React 프런트엔드.

UI 빌드에 대한 자세한 내용과 가이드라인은 [디자인 및 UI 스타일 섹션](design/design-guidelines.md)을 참고하세요.

## 2단계: 확장 빌드하기

확장을 빌드하려면 새로 만든 디렉터리로 이동해 다음을 실행하세요.

```console
$ docker build -t <name-of-your-extension> .
```

`docker build`는 확장을 빌드하고 선택한 Hub 저장소와 이름이 같은 이미지를 생성합니다. 예를 들어 다음 질문에 `john/my-extension`이라고 답했다면,

```console
? Hub repository (eg. namespace/repository on hub): john/my-extension`
```

`docker build`는 이름이 `john/my-extension`인 이미지를 생성합니다.

## 3단계: 확장 설치 및 미리 보기

Docker Desktop에 확장을 설치하려면 다음을 실행하세요.

```console
$ docker extension install <name-of-your-extension>
```

설치가 완료되면 Docker Desktop에서 확장을 미리 볼 수 있습니다. **Extensions** 메뉴 아래에 **Quickstart** 항목이 표시됩니다. 이 항목을 선택하면 확장의 프런트엔드가 열립니다.

!!! tip "Tip"

    UI를 개발하는 동안에는 핫 리로딩을 사용해 확장 전체를 다시 빌드하지 않고 변경 사항을 테스트하면 편리합니다. 자세한 내용은 [UI를 개발하면서 미리 보기](dev/test-debug.md#hot-reloading-whilst-developing-the-ui)를 참고하세요.

확장에 속한 컨테이너를 살펴보고 싶을 수도 있습니다. 기본적으로 확장 컨테이너는 Docker Dashboard에서 숨겨집니다. 이 설정은 **Settings**에서 변경할 수 있습니다. 자세한 내용은 [확장 컨테이너를 표시하는 방법](dev/test-debug.md#show-the-extension-containers)을 참고하세요.

## 4단계: 확장을 Marketplace에 제출하고 게시하기

!!! important "Important"

    Docker가 Marketplace 보안을 검토하는 동안 Docker Extensions Marketplace에 대한 신규 제출이 일시 중단되었습니다. 기존 확장은 계속 업데이트할 수 있으며, 비공개 Marketplace 확장은 영향을 받지 않습니다. 추가 질문이 있으면 extensions@docker.com으로 문의하세요.

모든 Docker Desktop 사용자가 확장을 사용할 수 있게 하려면 Marketplace에 게시하도록 제출할 수 있습니다. 자세한 내용은 [게시](extensions/index.md)를 참고하세요.

## 정리하기

확장을 제거하려면 다음을 실행하세요.

```console
$ docker extension rm <name-of-your-extension>
```

## 다음 단계

- 확장을 위한 더 [고급 프런트엔드](build/frontend-extension-tutorial.md)를 빌드합니다.
- 확장을 [테스트하고 디버깅](dev/test-debug.md)하는 방법을 알아봅니다.
- [확장의 CI를 설정](dev/continuous-integration.md)하는 방법을 알아봅니다.
- 확장 [아키텍처](architecture/index.md)를 자세히 알아봅니다.
- [UI 디자인](design/design-guidelines.md)을 자세히 알아봅니다.
