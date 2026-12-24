<!-- 원문: https://docs.docker.com/ai-governance/organization/audit/siem/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 감사 이벤트를 SIEM으로 전달하기

**구독:** AI Governance<br>
**대상:** 관리자

Docker AI Governance 감사 이벤트를 보안 정보 및 이벤트 관리(SIEM) 시스템으로 보내 Docker 거버넌스 데이터를 다른 보안 신호와 함께 중앙에서 관리하세요. 방법은 감사 레코드가 어디로 전달되는지에 따라 다릅니다.

- 클라우드 전달에서는 Docker가 지원되는 SIEM 목적지로 이벤트를 직접 전달합니다.
- 로컬 전달에서는 자체 로그 전송 도구가 각 머신에서 감사 파일을 수집합니다.

## Docker Cloud에서 이벤트 전달하기

Docker는 Docker Home에서 추가한 SIEM 목적지로 Docker Cloud의 감사 이벤트를 전달합니다.

### 지원되는 목적지

| 목적지                                                                                               | 연결 방식                  | 필요한 항목                                                                              |
| ---------------------------------------------------------------------------------------------------- | -------------------------- | ---------------------------------------------------------------------------------------- |
| [Splunk Cloud](https://docs.splunk.com/)                                                             | HTTP Event Collector (HEC) | HEC 수집 URL과 HEC 토큰. 선택적으로 Splunk 인덱스 이름.                                  |
| [Dynatrace](https://docs.dynatrace.com/)                                                             | Log Ingest API             | Log Ingest API URL과 `logs.ingest` 범위가 있는 API 토큰.                                 |
| [Datadog](https://docs.datadoghq.com/)                                                               | HTTP 로그 수집 API         | 사용 중인 Datadog 사이트의 로그 수집 URL과 API 키.                                       |
| [Sumo Logic](https://www.sumologic.com/help/)                                                        | HTTP Source                | HTTP Source URL과 HTTP Logs & Metrics 소스의 인증 토큰.                                  |
| [CrowdStrike Falcon Next-Gen SIEM](https://library.humio.com/logscale-api/log-shippers-hec-raw.html) | HEC / HTTP Event Connector | 커넥터의 API URL과 API 키. 추가할 때 API URL 끝에 `/raw`를 붙이세요.                     |

### 시작하기 전에

조직 소유자 접근 권한 또는 AI Governance 감사 권한이 있는 [사용자 지정 역할](../../../security/roles-and-permissions/custom-roles/index.md)이 필요합니다.

SIEM 전달을 사용하려면 조직에서 클라우드 전달이 활성화되어 있어야 합니다. 아직 활성화하지 않았다면 SIEM 목적지를 구성하기 전에 **AI Platform** > **Audit logs** > **Audit delivery**에서 활성화하세요. 자세한 내용은 [감사 전달 구성](configure.md)을 참고하세요.

지원되는 목적지에 나열된, 목적지에 필요한 엔드포인트 URL과 자격 증명을 준비하세요. 일부 목적지에서는 먼저 커넥터나 소스를 만들어야 합니다.

### SIEM 목적지 추가하기

1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다.
1. **AI Platform** > **Audit logs**로 이동합니다.
1. **Export & Connectors**를 엽니다.
1. **Add destination**을 선택합니다.
1. 목적지를 선택하고 양식을 작성합니다.
1. **Save**를 선택합니다.

Docker는 저장하기 전에 제공된 자격 증명으로 엔드포인트에 접근할 수 있는지 확인합니다. 확인에 실패하면 URL과 자격 증명이 올바른지, 인터넷에서 엔드포인트에 접근할 수 있는지 확인하세요.

### 목적지 편집 또는 삭제하기

**SIEM forwarding** 목록에서 목적지 옆의 메뉴를 선택해 편집하거나 삭제합니다. 편집 양식에서 자격 증명을 업데이트하고 해당 목적지에 대한 전달을 켜거나 끌 수 있습니다. 목적지를 삭제하면 엔드포인트와 저장된 자격 증명이 영구적으로 제거되며 되돌릴 수 없습니다.

## 로그 전송 도구로 로컬 감사 파일 수집하기

로컬 전달에서는 각 머신이 자체 감사 디렉터리의 `.jsonl` 파일에 감사 레코드를 씁니다. 운영 체제별 디렉터리와 파일 이름 지정 방식은 [레코드가 저장되는 위치](index.md#where-records-are-stored)를 참고하세요.

로그 전송 도구가 감사 디렉터리를 가리키게 하고 `.jsonl` 파일만 수집하도록 구성하세요. Splunk Universal Forwarder, Filebeat, CrowdStrike Falcon LogScale 같은 도구는 디렉터리를 읽고 각 줄을 이벤트로 전달합니다. 진행 중인 레코드는 완료될 때까지 `.tmp` 파일에 있으므로 수집기에 불완전한 레코드가 보이는 일은 없습니다.
