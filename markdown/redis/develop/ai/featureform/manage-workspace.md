<!-- 원문: https://redis.io/docs/latest/develop/ai/featureform/manage-workspace/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 워크스페이스 관리하기

ff CLI로 Redis Feature Form 워크스페이스를 만들고, 접근 권한을 확인하고, 모니터링하고, 삭제합니다.

워크스페이스는 Redis Feature Form의 독립적인 환경입니다. 각 워크스페이스는 자체 리소스 그래프, 공급자, 비밀 참조, 카탈로그 항목, 제공 메타데이터를 소유하며, 워크스페이스 간에는 아무것도 공유되지 않습니다. 워크스페이스를 사용하여 dev, staging, prod와 같은 환경을 분리하거나, 공유 배포에서 독립적인 팀에 각자의 격리된 영역을 제공하세요.

각 워크스페이스에는 다음이 있습니다.

- 고유한 이름과 선택적 설명.
- 가장 최근에 적용된 리소스 그래프를 추적하는 `last_applied_version`.
- 자동으로 만들어지는 내장 `env` 비밀 공급자.

이 페이지의 작업에는 다음 두 역할 중 하나가 필요합니다.

- 전역 관리자(`global_admin`)는 워크스페이스를 만들고 접근 권한을 부여합니다.
- 워크스페이스 관리자(`workspace_admin`)는 자신의 접근 권한을 확인하고, 상태 점검을 실행하고, 워크스페이스를 업데이트하거나 삭제합니다.

내장 역할의 전체 목록과 범위 모델은 [인증과 RBAC](https://redis.io/docs/latest/operate/featureform/configure-auth/)를 참고하세요.

이 페이지에서는 `ff` CLI를 다룹니다. 원하는 경우 Feature Form 대시보드에서 UI로 같은 워크스페이스 작업을 수행할 수 있습니다.

이 페이지의 대부분의 명령은 위치 인수 또는 `--workspace` 플래그를 통해 UUID로 워크스페이스를 식별합니다. `ff workspace create` 또는 `ff workspace list`로 UUID를 찾으세요. 아래 예제에서는 `<workspace-id>`를 사용하므로 실제 UUID로 바꾸세요.

## 워크스페이스를 만들고 접근 권한 부여하기

전역 관리자가 워크스페이스를 만들고 이를 관리할 워크스페이스 관리자에게 인계합니다.

### 1. 워크스페이스 만들기

```bash
ff workspace create demo-workspace \
  --description "Workspace for the feature workflow docs path"
```

이 명령은 새 워크스페이스의 ID, 이름, 설명, 버전, 타임스탬프가 있는 테이블을 반환합니다.

```text
ID                                    NAME            DESCRIPTION                              VERSION  CREATED              UPDATED
7f2e4d8c-3a91-4b6d-9f0a-5e8c1b2d3f4a  demo-workspace  Workspace for the feature workflow ...   0        2026-05-12 14:03:21  2026-05-12 14:03:21
```

ID를 저장하세요. 아래 RBAC 명령에 필요합니다.

### 2. 워크스페이스 관리자 접근 권한 부여하기

```bash
ff rbac grant workspace_admin \
  --workspace <workspace-id> \
  --user alice@example.com
```

대신 그룹이나 서비스 계정을 바인딩하려면 `--group <group-id>` 또는 `--service-account <service-account-id>`를 사용하세요. `--user`, `--group`, `--service-account` 중 정확히 하나가 필요합니다.

### 3. 바인딩 확인하기

```bash
ff rbac list --workspace <workspace-id>
```

지정한 사용자, 그룹 또는 서비스 계정에 바인딩된 새 역할이 표시되어야 합니다. 바인딩마다 한 행을 표시하는 대신 사용자, 그룹 또는 서비스 계정별로 바인딩을 묶는 다른 보기가 필요하면 `ff rbac subjects --workspace <workspace-id>`를 사용하세요.

워크스페이스를 만들어도 다른 사용자에게 접근 권한이 자동으로 부여되지 않습니다. 각 구성원에게 자체 바인딩이 필요합니다.

## 워크스페이스 접근 권한 확인하기

워크스페이스가 이미 존재하고, 공급자를 등록하거나 리소스를 적용하거나 피처를 제공할 수 있는지 확인해야 할 때 이 점검을 사용하세요.

```bash
# Verify your identity.
ff auth whoami
ff rbac whoami

# Confirm the workspace is visible to you.
ff workspace list
ff workspace get --name demo-workspace

# Confirm your binding.
ff rbac list --workspace <workspace-id>
```

사용자, 그룹 또는 서비스 계정 바인딩이 목록에 표시되어야 합니다. 표시되지 않으면 전역 관리자에게 위 단계에 따라 접근 권한을 부여해 달라고 요청하세요.

## 워크스페이스 상태 점검하기

워크스페이스가 정상인지 확인하려면 정기적으로, 또는 무언가 잘못된 것 같을 때마다 다음 명령을 실행하세요.

```bash
# Confirm the CLI can reach the deployment.
ff ping

# Inspect workspace metadata, including last_applied_version.
ff workspace get <workspace-id>

# List configured providers and secret providers.
ff provider list --workspace <workspace-id>
ff secret-provider list --workspace <workspace-id>

# Inspect graph overview and stats.
ff graph workspace stats --workspace <workspace-id>

# List catalog locations for materialized resources.
ff catalog list --workspace <workspace-id>
```

또한 제공 클라이언트와 데이터프레임 클라이언트가 예상한 전송 방식과 상태 백엔드를 가리키는지 확인하세요.

## 워크스페이스 업데이트하기

워크스페이스의 이름이나 설명을 변경하세요.

```bash
ff workspace update <workspace-id> \
  --name demo-workspace \
  --description "Updated description"
```

업데이트는 메타데이터에만 영향을 줍니다. 공급자, 리소스 그래프, 카탈로그 항목은 건드리지 않습니다.

## 워크스페이스 삭제하기

!!! warning "경고"

    워크스페이스를 삭제하면 공급자, 비밀 참조, 리소스 그래프, 카탈로그 항목, 제공 메타데이터 등 워크스페이스 범위의 모든 데이터가 영구적으로 제거됩니다. 이 작업은 되돌릴 수 없습니다.

```bash
ff workspace delete <workspace-id> --force
```

`--force`는 대화형 확인 프롬프트를 건너뜁니다. 더 안전한 대화형 삭제를 원하면 생략하세요.

## 문제 해결

- **공급자 또는 적용 명령에서 `permission denied` 발생.** 계정에 워크스페이스 쓰기 권한이 없습니다. `ff rbac list --workspace <workspace-id>`를 실행하여 바인딩을 확인하고, 없으면 전역 관리자에게 적절한 역할을 부여해 달라고 요청하세요.
- **`workspace not found`.** 보통 배포가 잘못되었거나, 전송 방식이 잘못되었거나, 워크스페이스 이름에 오타가 있음을 의미합니다. `ff workspace list`를 사용하여 실제로 무엇이 보이는지 확인하세요.
- **적용 후 워크스페이스, 공급자 또는 리소스가 없음.** 메모리 기반 상태에서는 gRPC와 REST가 별개의 상태 도메인처럼 동작할 수 있습니다. 먼저 전송 방식 불일치를 확인하고, 공유 환경에는 내구성 있는 PostgreSQL 기반 상태를 사용하세요.

## 다음 단계

- [공급자를 등록하여](https://redis.io/docs/latest/develop/ai/featureform/register-providers/) 워크스페이스를 저장소, 컴퓨팅, 카탈로그 시스템에 연결하세요.
- 배포 전체의 역할과 범위 모델은 [인증과 RBAC](https://redis.io/docs/latest/operate/featureform/configure-auth/)를 참고하세요.
- 워크스페이스, 리소스 그래프, 제공 모델은 [개념](concepts.md)을 참고하세요.
