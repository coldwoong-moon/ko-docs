<!-- 원문: https://docs.docker.com/ai-governance/organization/audit/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 감사 로그

**구독:** AI Governance<br>
**대상:** 관리자

조직의 정책은 샌드박스가 할 수 있는 작업을 결정합니다. 감사 로그는 실제로 일어난 일을 보여 줍니다. Docker가 조직의 샌드박스에서 온 요청을 판정할 때마다, 누가 요청했는지, 어떤 요청이었는지, Docker가 어떻게 결정했는지가 레코드에 기록됩니다. 레코드는 Docker Home에서 검토하거나, 내보내거나, SIEM으로 전달하거나, 각 머신에서 수집할 수 있습니다.

이 페이지에서는 감사 로그가 무엇을 기록하는지, 레코드가 어디로 가는지, 레코드로 무엇을 할 수 있는지 설명합니다.

!!! note "Note"

    감사 로그는 개발자의 머신에서 실행되는 로컬 샌드박스를 다룹니다. 클라우드 샌드박스는 다루지 않습니다. 클라우드 네트워크 결정은 [클라우드 정책 로그](../../../sandboxes-cli/cloud/network-policy.md#inspect-network-policy)를 참고하세요.

## 감사 로그가 기록하는 내용

감사 로그는 Docker Sandboxes의 두 가지 이벤트, 즉 각 요청에 대한 정책 결정과 샌드박스 세션 수명 주기 이벤트를 다룹니다.

레코드에는 누가 요청했는지, 무엇을 대상으로 했는지, 정책이 어떻게 결정했는지 같은 메타데이터만 포함됩니다. 프롬프트 내용, 에이전트 출력, 매개변수 값은 절대 포함되지 않습니다. 레코드에 포함될 수 있는 모든 필드는 [감사 레코드 레퍼런스](../../reference/audit-records.md)를 참고하세요.

AI 거버넌스가 Audit only 또는 Enforce policies 중 어느 쪽으로든 켜져 있으면, Docker는 Docker Sandboxes를 사용할 수 있고 AI Governance 라이선스가 있는 조직의 모든 로그인한 구성원의 활동을 기록합니다. AI 거버넌스가 꺼져 있으면 구성원은 조직에 대한 레코드를 생성하지 않으므로 감사 이벤트나 SIEM 전달 출력에 나타나지 않습니다. 자세한 내용은 [AI 거버넌스 켜기](../manage-governance.md#turn-on-ai-governance)를 참고하세요.

## 전달 모드

Docker는 감사 레코드에 대해 두 가지 전달 모드를 지원합니다.

- **Local disk**: 샌드박스 데몬이 각 호스트에 JSON Lines(`.jsonl`) 파일을 씁니다. 호스트 로컬 보존, 에어갭 환경에서의 수집 또는 자체 로그 전송 도구를 통한 수집에 이 모드를 사용하세요.
- **Docker Cloud**: Docker가 감사 레코드를 Docker Cloud에 저장합니다. 클라우드 전달은 호스팅된 감사 로그 보기, CSV 내보내기, SIEM 스트리밍, Audit Logs API의 기반이 됩니다.

조직에서 사용할 전달 모드를 선택하려면 [감사 전달 구성](configure.md)을 참고하세요.

### 레코드가 저장되는 위치

로컬 전달에서는 각 머신의 샌드박스 데몬이 감사 레코드를 자신의 감사 디렉터리에 씁니다. 로컬 파일은 클라우드 전달이 켜져 있는지와 관계없이 파일을 생성한 호스트에 남습니다.

디렉터리는 각 운영 체제의 애플리케이션 로그 관례를 따릅니다.

| OS      | 기본 경로                                                         |
| ------- | ----------------------------------------------------------------- |
| macOS   | `~/Library/Logs/com.docker.sandboxes/sandboxes/auditkit/`         |
| Linux   | `${XDG_STATE_HOME:-~/.local/state}/sandboxes/sandboxes/auditkit/` |
| Windows | `%LOCALAPPDATA%\DockerSandboxes\sandboxes\logs\auditkit\`         |

각 파일의 이름은 `audit-<utc-timestamp>-<process-uuid>-<seq>.jsonl`입니다. 데몬은 먼저 임시 `.tmp` 파일에 레코드를 쓴 다음, 순환 임계값에 도달하거나 정상적으로 종료될 때 파일 이름을 `.jsonl`로 바꿉니다. 기본 임계값은 5분, 이벤트 1000개, 50 MiB 중 먼저 도달하는 값입니다. `.tmp` 파일은 아직 쓰는 중이므로 `.jsonl` 파일만 수집하세요.

Docker Sandboxes는 `.jsonl` 파일을 절대 삭제하지 않으므로, 보존과 정리는 로그 전송 도구나 자체 관리 절차에서 처리해야 합니다.

## 레코드로 할 수 있는 작업

감사 레코드를 사용하는 방법은 레코드가 어디로 가는지에 따라 다릅니다.

- 클라우드 전달을 사용하면 Docker Home에서 [인사이트를 검토](insights.md)하고 [이벤트를 보고 내보낼](view-export.md) 수 있으며, [SIEM으로 전달](siem.md)하고 [Audit Logs API로 가져올](api.md) 수 있습니다. 인사이트, 호스팅된 보기, CSV 내보내기, SIEM 전달, API에는 모두 클라우드 전달이 필요합니다. 로컬 전달만으로는 이 기능을 사용할 수 없습니다.
- 로컬 전달을 사용하면 자체 로그 전송 도구로 각 머신에서 `.jsonl` 파일을 수집하세요. 자세한 내용은 [로그 전송 도구로 로컬 감사 파일 수집하기](siem.md#collect-local-audit-files-with-a-log-shipper)를 참고하세요.

## 데이터 처리

클라우드 전달이 켜져 있으면 Docker는 감사 레코드를 Docker Cloud에 90일 동안 저장합니다. Docker 서비스에 적용되는 법률 및 개인정보 보호 약관은 Docker의 [서비스 약관](https://www.docker.com/legal/docker-terms-service/)과 [개인정보 처리방침](https://www.docker.com/legal/privacy/)을 참고하세요.
