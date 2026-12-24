<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/architecture/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 확장 아키텍처

확장은 Docker Desktop 안에서 실행되는 애플리케이션입니다. Docker 이미지로 패키징되어 Docker Hub를 통해 배포되며, 사용자는 Docker Desktop Dashboard 안의 Marketplace나 Docker Extensions CLI를 통해 설치합니다.

확장은 다음 세 가지 (선택적) 구성 요소로 이루어질 수 있습니다.

- 프런트엔드(또는 사용자 인터페이스): Docker Desktop의 대시보드 탭에 표시되는 웹 애플리케이션
- 백엔드: Docker Desktop VM에서 실행되는 하나 이상의 컨테이너화된 서비스
- 실행 파일: 확장을 설치할 때 Docker Desktop이 호스트에 복사하는 셸 스크립트 또는 바이너리

![확장의 세 가지 구성 요소 개요](../../../../../docker/extensions/extensions-sdk/architecture/images/extensions-architecture.png.webp)

확장에 이 구성 요소가 모두 있어야 하는 것은 아니지만, 확장 기능에 따라 적어도 하나는 있어야 합니다.
이러한 구성 요소를 구성하고 실행하기 위해 Docker Desktop은 `metadata.json` 파일을 사용합니다. 자세한 내용은 [메타데이터](metadata.md) 섹션을 참고하세요.

## 프런트엔드

프런트엔드는 기본적으로 HTML, Javascript, CSS로 만든 웹 애플리케이션입니다. 간단한 HTML 파일, 순수 Javascript 또는 React나 Vue.js 같은 프런트엔드 프레임워크로 빌드할 수 있습니다.

Docker Desktop이 확장을 설치할 때 `metadata.json`의 `ui` 섹션에 정의된 대로 확장 이미지에서 UI 폴더를 추출합니다. 자세한 내용은 [ui 메타데이터 섹션](metadata.md#ui-section)을 참고하세요.

사용자가 **Extensions** 탭을 클릭할 때마다 Docker Desktop은 처음인 것처럼 확장의 UI를 초기화합니다. 사용자가 탭에서 벗어나면 UI 자체와 UI가 시작한 모든 하위 프로세스(있는 경우)가 종료됩니다.

프런트엔드는 [Extensions SDK](https://www.npmjs.com/package/@docker/extension-api-client)를 통해 `docker` 명령을 호출하거나, 확장 백엔드와 통신하거나, 호스트에 배포된 확장 실행 파일을 호출할 수 있습니다.

!!! tip "Tip"

    `docker extension init`는 React 기반 확장을 생성합니다. 하지만 이를 자신의 확장을 위한 출발점으로 삼아 Vue, Angular, Svelte 등 다른 프런트엔드 프레임워크를 사용하거나, 순수 Javascript를 그대로 사용할 수도 있습니다.

확장의 [프런트엔드 빌드](../build/frontend-extension-tutorial.md)에 대해 자세히 알아보세요.

## 백엔드

확장은 프런트엔드 애플리케이션과 함께 하나 이상의 백엔드 서비스도 포함할 수 있습니다. 대부분의 경우 확장에는 백엔드가 필요하지 않으며, SDK를 통해 docker 명령을 호출하는 것만으로 기능을 구현할 수 있습니다. 하지만 확장에 백엔드 서비스가 필요한 경우도 있습니다. 예를 들면 다음과 같습니다.

- 프런트엔드보다 오래 유지되어야 하는 장기 실행 프로세스를 실행하는 경우
- 로컬 데이터베이스에 데이터를 저장하고 REST API로 다시 제공하는 경우
- 버튼이 오래 실행되는 프로세스를 시작하는 경우처럼 확장 상태를 저장해, 확장에서 나갔다가 돌아와도 프런트엔드가 중단한 지점부터 이어 갈 수 있게 하는 경우
- compose 파일에서 폴더를 마운트하는 등의 방법으로 Docker Desktop VM의 특정 리소스에 접근하는 경우

!!! tip "Tip"

    `docker extension init`는 Go 백엔드를 생성합니다. 하지만 이를 자신의 확장을 위한 출발점으로 삼아 Node.js, Python, Java, .Net 또는 다른 어떤 언어와 프레임워크든 사용할 수 있습니다.

일반적으로 백엔드는 Docker Desktop VM 안에서 실행되는 컨테이너 하나로 이루어집니다. 내부적으로 Docker Desktop은 Docker Compose 프로젝트를 만들고, `metadata.json`의 `vm` 섹션에 있는 `image` 옵션으로 컨테이너를 만든 다음, 이를 Compose 프로젝트에 연결합니다. 자세한 내용은 [`vm` 메타데이터 섹션](metadata.md#vm-section)을 참고하세요.

경우에 따라 `image` 대신 `compose.yaml` 파일을 사용할 수 있습니다. 이는 볼륨을 마운트하거나 [capability](../../../engine/containers/run.md#runtime-privilege-and-linux-capabilities)를 요청하는 등 Docker 이미지만으로는 표현할 수 없는 더 구체적인 옵션이 백엔드 컨테이너에 필요할 때 유용합니다. `compose.yaml` 파일은 데이터베이스나 메시지 브로커처럼 확장에 필요한 여러 컨테이너를 추가하는 데도 사용할 수 있습니다.
Compose 파일이 여러 서비스를 정의하는 경우 SDK는 그중 첫 번째 서비스에만 연결할 수 있습니다.

!!! note "Note"

    경우에 따라 백엔드에서 Docker Engine과도 상호 작용하는 것이 유용합니다.
    백엔드에서 [Docker 소켓을 사용하는 방법](../guides/use-docker-socket-from-backend.md)을 참고하세요.

백엔드와 통신할 수 있도록 Extension SDK는 프런트엔드에서 `GET`, `POST`, `PUT`, `HEAD`, `DELETE` 요청을 보내는 [함수](../dev/api/backend.md#get)를 제공합니다. 내부적으로 통신은 운영 체제에 따라 소켓이나 명명된 파이프를 통해 이루어집니다. 백엔드가 포트에서 수신 대기한다면 호스트나 컨테이너에서 이미 실행 중인 다른 애플리케이션과의 충돌을 막기 어려울 것입니다. 또한 일부 사용자는 머신에서 포트를 열 수 없는 제한된 환경에서 Docker Desktop을 실행합니다.

![백엔드와 프런트엔드 통신](../../../../../docker/extensions/extensions-sdk/architecture/images/extensions-arch-2.png.webp)

마지막으로, 백엔드는 컨테이너에서 실행되고 소켓에서 수신 대기할 수 있기만 하면 어떤 기술로든 빌드할 수 있습니다.

확장에 [백엔드를 추가](../build/backend-extension-tutorial.md)하는 방법을 자세히 알아보세요.

## 실행 파일

프런트엔드와 백엔드 외에 확장은 실행 파일도 포함할 수 있습니다. 실행 파일은 확장을 설치할 때 호스트에 설치되는 바이너리 또는 셸 스크립트입니다. 프런트엔드는 [확장 SDK](../dev/api/backend.md#invoke-an-extension-binary-on-the-host)로 실행 파일을 호출할 수 있습니다.

이러한 실행 파일은 확장이 AWS, `kubectl` 등의 서드파티 CLI 도구와 상호 작용해야 할 때 유용합니다.
실행 파일을 확장과 함께 제공하면 사용자의 머신에서 항상 올바른 버전의 CLI 도구를 사용할 수 있습니다.

Docker Desktop이 확장을 설치할 때 `metadata.json`의 `host` 섹션에 정의된 대로 실행 파일을 호스트에 복사합니다. 자세한 내용은 [`host` 메타데이터 섹션](metadata.md#host-section)을 참고하세요.

![실행 파일과 프런트엔드 통신](../../../../../docker/extensions/extensions-sdk/architecture/images/extensions-arch-3.png.webp)

하지만 실행 파일은 사용자의 머신에서 실행되므로 실행되는 플랫폼에서 사용할 수 있어야 합니다.
예를 들어 `kubectl` 실행 파일을 제공하려면 Windows, Mac, Linux용으로 각각 다른 버전을 제공해야 합니다. 멀티 아키텍처 이미지에도 올바른 아키텍처(AMD / ARM)용으로 빌드된 바이너리가 포함되어야 합니다.

자세한 내용은 [host 메타데이터 섹션](metadata.md#host-section)을 참고하세요.

[호스트 바이너리를 호출](../guides/invoke-host-binaries.md)하는 방법을 알아보세요.
