<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/extensions/DISTRIBUTION/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 확장 패키징 및 릴리스하기

이 페이지에는 확장을 패키징하고 배포하는 방법에 대한 추가 정보가 있습니다.

## 확장 패키징하기

Docker 확장은 Docker 이미지로 패키징됩니다. UI, 백엔드 서비스(호스트 또는 VM), 필요한 모든 바이너리를 포함한 전체 확장 런타임이 확장 이미지에 포함되어야 합니다.
모든 확장 이미지는 파일 시스템 루트에 [확장의 내용](../architecture/metadata.md)을 정의하는 `metadata.json` 파일을 포함해야 합니다.

Docker 이미지에는 확장에 대한 정보를 제공하는 여러 [이미지 레이블](labels.md)이 있어야 합니다. [확장 레이블](labels.md)을 사용해 확장 개요 정보를 제공하는 방법을 참고하세요.

확장을 패키징하고 릴리스하려면 Docker 이미지를 빌드하고(`docker build`), 확장의 버전을 관리할 수 있는 특정 태그로 이미지를 [Docker Hub](https://hub.docker.com/)에 푸시해야 합니다(`docker push`).

## 확장 릴리스하기

확장의 최신 버전을 가져오고 사용 가능한 업데이트가 있는지 알 수 있으려면 Docker 이미지 태그가 semver 규칙을 따라야 합니다. 유의적 버전에 대해 자세히 알아보려면 [semver.org](https://semver.org/)를 참고하세요.

사용자가 ARM/AMD 하드웨어에 확장을 설치할 수 있도록 확장 이미지는 멀티 아키텍처 이미지여야 합니다. 이러한 멀티 아키텍처 이미지에는 ARM/AMD 전용 바이너리를 포함할 수 있습니다. Mac 사용자는 아키텍처에 맞는 이미지를 자동으로 사용합니다.
호스트에 바이너리를 설치하는 확장은 같은 확장 이미지에 Windows 바이너리도 제공해야 합니다. 확장용 [멀티 아키텍처 이미지를 빌드](multi-arch.md)하는 방법을 참고하세요.

코드 저장소에 대한 제약 없이 확장을 구현할 수 있습니다. Docker가 확장을 사용하기 위해 코드 저장소에 접근할 필요는 없습니다. 또한 Docker Desktop 릴리스에 의존하지 않고 확장의 새 릴리스를 관리할 수 있습니다.

## 새 릴리스와 업데이트

새 태그가 지정된 새 이미지를 Docker Hub에 푸시해 Docker 확장의 새 버전을 릴리스할 수 있습니다.

확장에 해당하는 이미지 저장소에 푸시된 모든 새 이미지는 해당 확장의 새 버전을 정의합니다. 이미지 태그는 버전 번호를 식별하는 데 사용됩니다. 버전을 쉽게 이해하고 비교할 수 있도록 확장 버전은 semver를 따라야 합니다.

Docker Desktop은 마켓플레이스에 게시된 확장 목록에서 새 버전을 검색하고, 특정 확장을 업그레이드할 수 있을 때 사용자에게 알림을 제공합니다. Marketplace에 속하지 않은 확장에는 현재 자동 업데이트 알림이 없습니다.

사용자는 Docker Desktop 자체를 업데이트하지 않고도 모든 확장의 최신 버전을 다운로드하고 설치할 수 있습니다.

## Extension API 의존성

확장은 의존하는 Extension API 버전을 지정해야 합니다. Docker Desktop은 확장에 필요한 버전을 확인하고, 현재 설치된 Docker Desktop 버전과 호환되는 확장만 설치하도록 제안합니다. 사용 가능한 최신 확장을 설치하려면 사용자가 Docker Desktop을 업데이트해야 할 수도 있습니다.

확장 이미지 레이블은 확장이 의존하는 API 버전을 지정해야 합니다. 이를 통해 Docker Desktop은 전체 확장 이미지를 미리 다운로드하지 않고도 확장 이미지의 최신 버전을 검사할 수 있습니다.

## 확장과 확장 SDK의 라이선스

[Docker Extension SDK](https://www.npmjs.com/package/@docker/extension-api-client)는 Apache 2.0 License로 라이선스가 부여되며 무료로 사용할 수 있습니다.

각 확장의 라이선스를 어떻게 지정해야 하는지에 대한 제약은 없으며, 새 확장을 만들 때 직접 결정하면 됩니다.
