<!-- 원문: https://docs.docker.com/engine/security/rootless/uid-gid-mapping/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# UID/GID 매핑

루트리스 모드와 [`userns-remap` 모드](../userns-remap.md)는 컨테이너의 UID와 GID를 호스트에 서로 다르게 매핑합니다.

- `userns-remap` 모드에서 컨테이너 UID `0`은 재매핑 사용자에 대해 `/etc/subuid`에 나열된 첫 번째 하위 UID로 매핑되고, 컨테이너 UID `n`은 `subuid + n`으로 매핑됩니다.
- 루트리스 모드에서 컨테이너 UID `0`은 루트리스 Docker를 실행하는 사용자의 호스트 UID(`id -u`의 결과)로 매핑되고, 컨테이너 UID `n`(`n >= 1`인 경우)은 `subuid + (n - 1)`로 매핑됩니다.

GID는 `/etc/subgid`를 사용해 같은 규칙을 따릅니다.

이 차이는 바인드 마운트한 디렉터리에 파일 권한을 설정할 때 중요합니다. 루트리스 모드에서는 호스트 사용자가 소유한 파일이 컨테이너 안에서 `root`가 소유한 것처럼 보입니다.
