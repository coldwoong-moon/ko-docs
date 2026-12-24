<!-- 원문: https://docs.langchain.com/langsmith/audit-logs-siem | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 감사 로그를 SIEM으로 전달하기

일정에 따라 LangSmith 감사 로그 이벤트를 가져와 SIEM으로 보냅니다. Splunk를 사용한 실제 예시를 포함합니다.

!!! note

    감사 로그는 [**Enterprise** 플랜](https://docs.langchain.com/langsmith/pricing-plans)에서 사용할 수 있습니다.

Organization Admin과 Organization Operator는 LangSmith [감사 로그](https://docs.langchain.com/langsmith/audit-logs)를 보안 정보 및 이벤트 관리(SIEM) 시스템으로 전달할 수 있습니다. 예약된 스크립트가 [감사 로그 API](https://docs.langchain.com/langsmith/audit-logs#query-audit-logs-via-api)에서 이벤트를 가져와 SIEM의 수집 엔드포인트로 게시합니다. 그러면 보안 팀이 에이전트 액세스 토큰 요청 같은 LangSmith 활동을 다른 시스템의 로그와 함께 검색할 수 있습니다.

이 페이지에서는 Splunk를 예시로 사용합니다. HTTP로 JSON 이벤트를 받는 모든 SIEM에 같은 접근 방식을 적용할 수 있습니다.

## 사전 준비 사항

[감사 로그 사전 요구 사항](https://docs.langchain.com/langsmith/audit-logs#prerequisites)을 충족하세요. [셀프 호스팅](self-hosted.md) 인스턴스에서는 먼저 [감사 로그를 활성화](https://docs.langchain.com/langsmith/audit-logs#enable-audit-logs-for-self-hosted-deployments)하세요. 또한 다음이 필요합니다.

- Organization Admin 또는 Organization Operator 역할이 있는 [개인 액세스 토큰 또는 서비스 키](create-account-api-key.md).
- 조직 ID.
- SIEM의 HTTP 엔드포인트와 토큰.
- 예시 스크립트를 실행하기 위한 Python 3.10 이상.

## 일정에 따라 이벤트 가져오기

LangSmith는 감사 로그를 다른 시스템으로 푸시하지 않습니다. 대신 일정에 따라 실행하는 스크립트가 새로운 시간 창의 이벤트를 가져옵니다. 이벤트는 [OCSF API Activity](https://schema.ocsf.io/1.7.0/classes/api_activity) 스키마를 따르며, 전체 LangSmith 레코드는 `unmapped.original_audit_log` 아래에 있습니다.

스크립트를 작성할 때는 다음을 따르세요.

- **시간 창에 지연을 두기**: LangSmith는 감사 이벤트를 배치로 기록하므로 이벤트가 요청 후 약 1분 뒤에 나타날 수 있습니다. 각 시간 창은 현재 시각보다 2분 전에 끝내세요.
- **시간 창을 연속으로 유지하기**: 일정과 시간 창에 같은 길이를 사용하세요. 예를 들어 5분 시간 창으로 5분마다 실행합니다.
- **커서 따라가기**: 각 응답은 최대 100개의 이벤트를 반환합니다. 응답에 커서가 없을 때까지 반환된 `cursor`를 전달하여 다음 페이지를 가져오세요.
- **`metadata.uid`로 중복 제거하기**: `start_time`과 `end_time`은 모두 경계를 포함하므로 시간 창 경계의 이벤트가 두 시간 창에 나타날 수 있습니다. `metadata.uid`는 이벤트마다 고유합니다.
- **실패한 시간 창 재시도하기**: 실패한 실행은 해당 시간 창을 건너뜁니다. [EventBridge Scheduler를 사용하는 AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/with-eventbridge-scheduler.html)처럼 데드 레터 큐가 있는 스케줄러는 재시도할 시간 창을 기록합니다.

[Splunk 예시](#forward-events-to-splunk)는 재시도를 제외한 모든 항목을 따릅니다. 각 검색에서 `dedup metadata.uid`로 중복을 제거합니다. 다른 SIEM으로 이벤트를 보내려면 `send_to_splunk` 함수를 바꾸세요.

## 에이전트 액세스 토큰 요청 찾기

에이전트 액세스 토큰은 배포된 에이전트를 다른 서비스에 식별시키는 단기 토큰입니다. LangSmith는 토큰을 발급할 때마다 `mint_agent_access_token` 작업으로 이벤트를 기록합니다.

- 이벤트는 에이전트의 조직과 워크스페이스에 속합니다. 여기에는 LangSmith가 대신 토큰을 요청하는 [Fleet](fleet/index.md) 에이전트도 포함됩니다.
- 실패한 요청은 이벤트를 기록하지 않습니다. 단, 에이전트 환경이 비활성화되어 LangSmith가 거부한 요청은 예외입니다. 이 거부는 토큰의 세부 정보 없이 실패한 이벤트로 기록됩니다.
- 토큰 자체는 기록되지 않습니다.

토큰의 세부 정보는 `unmapped.original_audit_log.enrichments.agent_access_token` 아래에 있습니다. 각 필드는 토큰에서 대응하는 클레임의 이름을 사용합니다. 이벤트를 토큰과 일치시키려면 토큰의 `jti` 또는 `sub`를 사용하세요. 토큰 자체를 확인하려면 [에이전트 액세스 토큰 검증하기](agent-access-tokens.md)를 참고하세요.

!!! note

    LangSmith는 아직 [위임된 토큰](agent-access-tokens.md#tell-app-only-and-delegated-tokens-apart)을 발급하지 않습니다. 발급하기 전까지는 `user:<ls_user_id>` 형식의 `sub`를 가진 이벤트가 없으며, 위임된 토큰을 검색해도 결과가 없습니다.

| 필드 | 설명 |
| --- | --- |
| `sub` | 토큰의 주체로, `agent:<agent_uuid>:env:<environment>` 형식의 에이전트 환경입니다. [위임된 토큰](agent-access-tokens.md#tell-app-only-and-delegated-tokens-apart)에서는 `user:<ls_user_id>` 형식의 사용자입니다. |
| `ls_agent_id` | 에이전트의 ID입니다. |
| `ls_agent_uuid` | 에이전트의 UUID입니다. |
| `ls_env` | 에이전트 환경입니다(예: `PRODUCTION`). |
| `ls_deployment_id` | 토큰을 요청한 배포입니다. |
| `ls_proof` | 배포가 자신의 신원을 증명한 방식입니다(예: `deployment_key`, `pod_token`, `sandbox_callback`). |
| `ls_user_id` | 실행에 연결된 사용자입니다(있는 경우). `sub`가 `user:<ls_user_id>`일 때만 위임된 토큰입니다. |
| `ls_trigger` | 크론 작업처럼 실행을 시작한 항목으로, `kind`와 `id`로 표시됩니다. 트리거된 실행에만 있습니다. |
| `aud` | 대상(audience), 즉 토큰을 사용할 서비스입니다. |
| `jti` | 토큰의 고유 ID입니다. |
| `exp` | 토큰의 만료 시각으로, RFC 3339 형식입니다. |

이벤트의 행위자는 `ls_proof`에 표시되는, 배포가 신원을 증명한 방식에 따라 달라집니다.

- **`deployment_key`**: `actor.user.credential_uid`가 키의 ID입니다.
- **`sandbox_callback`**: 샌드박스가 사용자를 위해 토큰을 요청했으며 `unmapped.original_audit_log.ls_user_id`가 해당 사용자입니다.
- **`pod_token`**: 두 필드가 모두 비어 있습니다. 파드 토큰을 사용하는 자체 배포와 Fleet 에이전트처럼 LangSmith가 대신 실행하는 에이전트에 해당합니다.

`resources`에는 에이전트의 UUID와 배포 ID가 나열됩니다. [API](https://docs.langchain.com/langsmith/smith-api/audit-logs/get-audit-logs)로 한 에이전트의 토큰을 찾으려면 에이전트의 UUID를 `resource_ids`로 전달하세요.

AWS, Azure, Google Cloud용 토큰도 이벤트를 기록합니다. 이를 클라우드 제공자의 로그와 일치시키려면 `sub`, `aud`, 시간을 사용하세요.

## Splunk로 이벤트 전달하기

이 예시는 Splunk [HTTP Event Collector](https://help.splunk.com/en/splunk-enterprise/get-started/get-data-in/10.6/get-data-with-http-event-collector/set-up-and-use-http-event-collector-in-splunk-web)(HEC)로 이벤트를 보낸 다음 에이전트 액세스 토큰 요청을 검색합니다.

### HEC 토큰 만들기

[Splunk Web에서 HEC 설정하기](https://help.splunk.com/en/splunk-enterprise/get-started/get-data-in/10.6/get-data-with-http-event-collector/set-up-and-use-http-event-collector-in-splunk-web)에 대한 Splunk의 가이드에 따라 Splunk에서 HEC 토큰을 만듭니다. 토큰에 `langsmith-audit-logs`처럼 알아보기 쉬운 이름을 지정하고, 토큰이 기록하는 인덱스를 확인해 두세요. 이 페이지의 검색은 `main`을 사용합니다. 전달 스크립트에 사용할 토큰 값을 복사하세요.

Splunk Enterprise에서 이벤트 엔드포인트는 `https://<splunk-host>:8088/services/collector/event`이며, `8088`은 기본 HEC 포트입니다.

### 전달 스크립트 실행하기

다음 스크립트를 `splunk_forwarder.py`로 저장합니다. 실행할 때마다 한 시간 창의 이벤트를 읽어 단일 요청으로 HEC에 게시합니다.

```python
"""Forward LangSmith audit log events to the Splunk HTTP Event Collector."""
import argparse
import json
import os
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone

LANGSMITH_URL = os.environ.get("LANGSMITH_API_URL", "https://api.smith.langchain.com")
LANGSMITH_HEADERS = {
    "X-API-Key": os.environ["LANGSMITH_API_KEY"],
    "X-Organization-Id": os.environ["LANGSMITH_ORG_ID"],
}
HEC_URL = os.environ["SPLUNK_HEC_URL"]
HEC_HEADERS = {"Authorization": "Splunk " + os.environ["SPLUNK_HEC_TOKEN"]}

def audit_events(start, end):
    cursor = None
    while True:
        query = {"start_time": start.isoformat(), "end_time": end.isoformat(), "limit": 100}
        if cursor:
            query["cursor"] = cursor
        url = f"{LANGSMITH_URL}/api/v1/audit-logs?{urllib.parse.urlencode(query)}"
        page = json.load(urllib.request.urlopen(urllib.request.Request(url, headers=LANGSMITH_HEADERS)))
        yield from page["items"]
        cursor = page.get("cursor")
        if not cursor or not page["items"]:
            return

def send_to_splunk(events):
    body = "".join(
        json.dumps({"time": event["time"], "source": "langsmith:audit_logs", "sourcetype": "_json", "event": event})
        for event in events
    )
    urllib.request.urlopen(urllib.request.Request(HEC_URL, data=body.encode(), headers=HEC_HEADERS))

parser = argparse.ArgumentParser()
parser.add_argument("--minutes", type=int, default=5)
args = parser.parse_args()

# Events can take about a minute to appear, so read a window that ended 2 minutes ago.
end = datetime.now(timezone.utc).replace(second=0, microsecond=0) - timedelta(minutes=2)
start = end - timedelta(minutes=args.minutes)
events = list(audit_events(start, end))
if events:
    send_to_splunk(events)
print(f"sent {len(events)} events from {start:%H:%M} to {end:%H:%M} UTC")
```

네 개의 환경 변수를 설정한 다음 스크립트를 실행합니다.

```bash
export LANGSMITH_API_KEY=<api-key>
export LANGSMITH_ORG_ID=<organization-id>
export SPLUNK_HEC_URL=https://<splunk-host>:8088/services/collector/event
export SPLUNK_HEC_TOKEN=<hec-token>
python3 splunk_forwarder.py --minutes 5
```

`LANGSMITH_API_URL`의 기본값은 GCP US API URL입니다. 다른 리전에서는 [리전 URL](cloud-regions.md#region-urls)에서 해당 리전의 API URL로 설정하세요. 셀프 호스팅 인스턴스에서는 `/api/v1` 없이 인스턴스의 기본 URL로 설정하세요.

5분마다 스크립트를 실행하려면 크론 항목을 추가합니다.

```bash
*/5 * * * * python3 /path/to/splunk_forwarder.py --minutes 5
```

크론은 셸 프로필을 로드하지 않으므로 crontab이나 래퍼 스크립트에서 환경 변수를 설정하세요.

### 에이전트 액세스 토큰 요청 검색하기

각 검색은 중복 이벤트를 제거하고 토큰의 긴 필드 경로를 `token.*`로 줄이는 것으로 시작합니다.

```text
index=main source="langsmith:audit_logs" api.operation=mint_agent_access_token
| dedup metadata.uid
| rename unmapped.original_audit_log.enrichments.agent_access_token.* as token.*
```

그런 다음 아래 중 하나를 추가합니다.

| 찾을 대상 | 추가할 내용 |
| --- | --- |
| 한 에이전트의 모든 토큰 | `\| search token.ls_agent_id="<agent-id>" \| table _time token.ls_env token.ls_proof token.aud token.jti` |
| 환경과 증명 방식별 토큰 요청 | `\| stats count by token.ls_env token.ls_proof` |
| 하나의 토큰 | `\| search token.jti="<jti>"` |
| 한 사용자를 지정한 토큰 | `\| search token.ls_user_id="<user-id>"` |
| 한 사용자의 위임된 토큰 | `\| search token.sub="user:<user-id>"` |
| 클라우드 제공자 토큰 | `\| search token.aud IN ("sts.amazonaws.com/langsmith-agents", "api://AzureADTokenExchange/langsmith-agents", "https://iam.googleapis.com/langsmith-agents") \| table _time token.sub token.aud token.exp` |

## 함께 보기

- [감사 로그](https://docs.langchain.com/langsmith/audit-logs)
- [OCSF API Activity 클래스](https://schema.ocsf.io/1.7.0/classes/api_activity)
- [Splunk Web에서 HTTP Event Collector 설정 및 사용하기](https://help.splunk.com/en/splunk-enterprise/get-started/get-data-in/10.6/get-data-with-http-event-collector/set-up-and-use-http-event-collector-in-splunk-web)
