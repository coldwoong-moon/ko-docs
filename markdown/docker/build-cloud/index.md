<!-- 원문: https://docs.docker.com/build-cloud/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Build Cloud

**구독:** Pro, Team, Business

Docker Build Cloud는 로컬과 CI 모두에서 컨테이너 이미지를 더 빠르게 빌드할 수 있게 해 주는 서비스입니다. 빌드는 워크로드에 맞게 최적의 규모로 준비된 클라우드 인프라에서 실행되며, 별도의 구성이 필요하지 않습니다. 이 서비스는 원격 빌드 캐시를 사용하여 어디서나 모든 팀 구성원이 빠르게 빌드할 수 있게 합니다.

## 문서 둘러보기

- [빌더 설정](setup.md): 로컬 환경을 클라우드 빌더에 연결합니다.
- [Docker Build Cloud로 빌드하기](usage.md): 클라우드 빌더를 사용하여 빌드를 실행합니다.
- [지속적 통합](ci.md): CI 파이프라인에서 Docker Build Cloud를 사용합니다.
- [빌더 설정 관리](builder-settings.md): 클라우드 빌더의 설정을 관리합니다.
- [빌드 최적화](https://docs.docker.com/build-cloud/optimize/): 클라우드에서 빌드할 때의 성능을 개선합니다.
- [릴리스 노트](https://docs.docker.com/build-cloud/release-notes/): Docker Build Cloud 릴리스를 살펴봅니다.

## Docker Build Cloud의 작동 방식

Docker Build Cloud를 사용하는 방법은 일반 빌드를 실행하는 것과 다르지 않습니다. 평소와 똑같이 `docker buildx build`를 사용하여 빌드를 호출합니다. 차이는 그 빌드가 어디서 어떻게 실행되는지에 있습니다.

기본적으로 빌드 명령을 호출하면 빌드는 Docker 데몬에 포함된 BuildKit의 로컬 인스턴스에서 실행됩니다. Docker Build Cloud를 사용하면 클라우드에서 원격으로 실행 중인 BuildKit 인스턴스에 빌드 요청을 보냅니다. 모든 데이터는 전송 중에 암호화됩니다.

원격 빌더는 빌드 단계를 실행하고, 결과 빌드 출력을 지정한 대상으로 보냅니다. 예를 들어 로컬 Docker Engine 이미지 저장소로 다시 보내거나 이미지 레지스트리로 보낼 수 있습니다.

Docker Build Cloud는 로컬 빌드에 비해 다음과 같은 이점을 제공합니다.

- 향상된 빌드 속도
- 공유 빌드 캐시
- 네이티브 멀티 플랫폼 빌드

가장 좋은 점은 빌더나 인프라 관리를 걱정할 필요가 없다는 것입니다. 빌더에 연결하고 빌드를 시작하기만 하면 됩니다. 조직에 프로비저닝된 각 클라우드 빌더는 단일 Amazon EC2 인스턴스에 완전히 격리되며, 빌드 캐시용 전용 EBS 볼륨과 전송 중 암호화를 갖춥니다. 즉, 클라우드 빌더 간에 공유되는 프로세스나 데이터가 없습니다.

!!! note "Note"

    Docker Build Cloud는 미국 동부(US East) 리전에서만 사용할 수 있습니다.

## Docker Build Cloud 이용하기

Docker Build Cloud를 시작하려면 [Docker 계정을 생성](../accounts/individual/create-account.md)하세요. Docker Build Cloud를 이용하는 방법은 두 가지입니다.

- 무료 Personal 계정 사용자는 7일 무료 평가판을 신청할 수 있으며, 이후 구독하여 이용할 수 있습니다. 무료 평가판을 시작하려면 [Docker Build Cloud Dashboard](https://app.docker.com/build/)에 로그인하여 화면의 안내를 따르세요.
- 유료 Docker 구독이 있는 모든 사용자는 Docker 제품군에 포함된 Docker Build Cloud를 이용할 수 있습니다. 자세한 내용은 [Docker 구독과 기능](https://www.docker.com/pricing?ref=Docs&refAction=DocsBuildCloud)을 참고하세요.

가입하고 빌더를 생성했으면 [로컬 환경에서 빌더를 설정](setup.md)하여 계속 진행하세요.

Docker Build Cloud와 관련된 역할과 권한에 대한 정보는 [역할과 권한](../security/roles-and-permissions/core-roles.md#docker-build-cloud)을 참고하세요.
