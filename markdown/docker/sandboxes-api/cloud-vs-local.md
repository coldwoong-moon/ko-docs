<!-- 원문: https://docs.docker.com/sandboxes-api/cloud-vs-local/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 로컬 및 Cloud 샌드박스의 API 지원

로컬 열은 실험적 런타임이 활성화되어 있다고 가정합니다. API에 연결하려면 [로컬 설정](connect.md#local) 또는 [Cloud 인증](authentication.md)을 참고하세요.

## 기능 표

| 기능 | 로컬 | Cloud |
| --- | :---: | :---: |
| [샌드박스 수명 주기](sdk/lifecycle.md) | 예 | 예 |
| [샌드박스를 중지](sdk/lifecycle.md#stop-restart-or-delete)하면 일어나는 일 | 프로세스가 종료됩니다. 파일은 유지됩니다. | 프로세스, 메모리, 파일이 유지됩니다. |
| [프로세스 요청과 파일 요청](sdk/lifecycle.md#check-a-stopped-sandbox)이 중지된 샌드박스를 시작 | 예 | 자동 재개가 활성화된 경우에만 |
| [키트, 환경, 컴퓨팅](sdk/environments.md) | 예 | 예 |
| [명령, 출력, 터미널](sdk/processes.md) | 예 | 예 |
| [작업 추적](sdk/operations.md) 또는 [HTTP로 이벤트 스트리밍](https://docs.docker.com/reference/api/sandboxes/latest/operations/getOperationEvents/) | 예 | 예 |
| [TCP 포트 게시](sdk/connectivity.md#publish-a-tcp-port) | 예 | 예 |
| [관리형 볼륨](sdk/volumes.md) | [지원 여부 확인](#check-your-target) | 예 |
| [저장된 시크릿 생성 및 읽기](sdk/secrets.md) | 예 | 예 |
| [승인된 도메인 관리](sdk/secrets.md#approve-the-domains-a-secret-can-reach) | [지원 여부 확인](#check-your-target) | [지원 여부 확인](#check-your-target) |
| [저장된 시크릿 교체](sdk/secrets.md#rotate-or-remove-the-credential) | 아니요 | 예 |
| [로컬 디렉터리 마운트](sdk/volumes.md#mount-a-local-directory) | 예 | 아니요 |
| 샌드박스 업데이트와 기한 | 아니요 | 예 |
| [파일](https://docs.docker.com/reference/api/sandboxes/latest/operations/getSandboxFileContent/) 또는 [아카이브](https://docs.docker.com/reference/api/sandboxes/latest/operations/importSandboxFiles/) 전송 | [`sbx` 나이틀리 사용](connect.md#local) | 예 |
| 스냅샷 [캡처](https://docs.docker.com/reference/api/sandboxes/latest/operations/createSnapshot/) 또는 [복원](https://docs.docker.com/reference/api/sandboxes/latest/operations/restoreSnapshot/) 및 [이미지 관리](https://docs.docker.com/reference/api/sandboxes/latest/operations/listImages/) | 아니요 | 예 |
| [엔드포인트 토큰](https://docs.docker.com/reference/api/sandboxes/latest/operations/createEndpointToken/) 또는 [SSH 인증서](https://docs.docker.com/reference/api/sandboxes/latest/operations/createSshCertificate/) 발급 | 아니요 | 예 |
| [작업 예약](https://docs.docker.com/reference/api/sandboxes/latest/operations/listSchedules/) | 아니요 | [지원 여부 확인](#check-your-target) |
| [ID 토큰 교환](https://docs.docker.com/reference/api/sandboxes/latest/operations/exchangeIdentity/) | 아니요 | [지원 여부 확인](#check-your-target) |
| 샌드박스 소유의 인라인 시크릿 생성 | 아니요 | 토큰만 |


## 대상 확인하기

로컬 API가 제공하는 기능은 `sbx` 버전과 데몬 설정에 따라 결정됩니다. Cloud에서는 배포된 API에 따라 지원 여부가 달라집니다. 코드에서 사용할 수 있는 메서드와 옵션은 SDK 버전에 따라 결정됩니다.

로컬 데몬이나 Cloud API로 [`GET /v0/features`](https://docs.docker.com/reference/api/sandboxes/latest/operations/getFeatures/)를 보내거나, SDK로 [배포 기능을 확인](sdk/operations.md#check-what-your-deployment-serves)하세요. 응답의 `actions` 맵에서 `served: true`는 대상이 해당 동작을 노출한다는 뜻입니다. Cloud는 동작을 호출할 때 계정 권한을 확인합니다.

- 로컬에서 관리형 볼륨을 만들고 연결하려면 `volume.create`에 `served: true`가 있는지, 그리고 `bindings.volumes`가 `sandbox.create` 입력에 있는지 확인합니다.
- 로컬 디렉터리를 마운트하려면 `storage.host_path`가 `sandbox.create` 입력에 있는지 확인합니다.
- 개별 파일의 경우 `file.get_content`와 `file.replace_content`를 확인합니다. 아카이브의 경우 `file.import`와 `file.export`를 확인합니다.
- Cloud 일정을 만들려면 `schedule.create`를 확인합니다. 일정 목록을 표시하려면 `schedule.list`를 확인합니다.
- Cloud에서 Docker ID 토큰을 교환하려면 `identity.exchange`를 확인합니다.
- 승인된 도메인을 관리하려면 `secretapproveddomain.get`과 `secretapproveddomain.replace`를 확인합니다.
- 로컬에서 저장된 시크릿을 삭제하려면 `secret.delete`를 확인합니다. 지원되는 시크릿 유형은 `secret_types`에서 확인하며, 저장된 시크릿은 `secret.create`에서, 인라인 시크릿은 `sandbox.create`에서 찾습니다.
