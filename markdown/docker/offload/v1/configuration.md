<!-- 원문: https://docs.docker.com/offload/v1/configuration/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Offload v1 구성하기

**구독:** Docker Offload, Docker Teams or Business subscription<br>
**요구 사항:** Docker Desktop

역할에 따라 서로 다른 수준에서 Docker Offload v1 설정을 구성할 수 있습니다. 조직 소유자는 조직의 모든 사용자에 대한 설정을 관리할 수 있고, 개별 개발자는 조직이 허용하는 경우 자신의 Docker Desktop 설정을 구성할 수 있습니다.

## 조직의 설정 관리하기

조직 소유자는 조직의 모든 사용자에 대한 Docker Offload v1 설정을 관리할 수 있습니다. 자세한 내용은 [Docker 제품 관리](../../accounts/organization/manage/manage-products.md)를 참고하세요. Docker Offload v1 사용량을 보려면 [Docker Offload v1 사용량](usage.md)을 참고하세요.

## Docker Desktop에서 설정 구성하기

개발자는 조직이 허용하는 경우 Docker Desktop에서 Docker Offload를 활성화하거나 비활성화할 수 있습니다. 이 설정을 관리하려면 다음과 같이 합니다.

1. Docker Desktop Dashboard를 열고 로그인합니다.
2. Docker Desktop Dashboard 헤더에서 설정 아이콘을 선택합니다.
3. **Settings**에서 **Docker Offload**를 선택합니다.
4. **Enable Docker Offload**를 전환합니다. 활성화하면 Offload 세션을 시작할 수 있습니다.

### 현재 버전의 Docker Offload로 이동하기

`docker offload create`와 `docker --cloud`를 사용하려면 **Enable Docker Offload**를 끄고 계정에 Docker Sandboxes 구독이 있는지 확인하세요. 설정을 끄는 것만으로는 접근 권한이 부여되지 않습니다. 달라지는 점은 [Docker Offload](../index.md)를 참고하세요.

설정을 켜 두면 v1을 계속 사용할 수 있습니다. 두 버전을 동시에 실행할 수는 없습니다.
