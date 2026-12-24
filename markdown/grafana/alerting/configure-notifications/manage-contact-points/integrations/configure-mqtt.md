<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/configure-notifications/manage-contact-points/integrations/configure-mqtt/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# MQTT 알림 설정하기

수신 지점에서 MQTT 통합을 사용하여 MQTT 브로커로 경보 알림을 보냅니다.

## 수신 지점에 MQTT 설정하기

MQTT 통합으로 수신 지점을 만들려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Alerting** -> **Notification configuration**으로 이동한 다음 **Contact points** 탭을 선택합니다.
1. **+ Add contact point**를 클릭합니다.
1. 수신 지점의 이름을 입력합니다.
1. **Integration** 목록에서 **MQTT**를 선택합니다.
1. **Broker URL** 필드에 브로커 URL을 입력합니다. `tcp`, `ssl`, `mqtt`, `mqtts`, `ws`, `wss` 스킴을 지원합니다. 예: `tcp://127.0.0.1:1883`.
1. **Topic** 필드에 MQTT 토픽 이름을 입력합니다.
1. (선택 사항) [추가 설정](#optional-settings)을 지정합니다.
1. **Save contact point**를 클릭합니다.

수신 지점을 테스트하고 알림을 활성화하는 방법을 포함하여 수신 지점에 대한 자세한 내용은 [수신 지점 설정하기](../index.md)를 참고하세요.

### 필수 설정

| 옵션 | 설명 |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Broker URL | MQTT 브로커의 URL입니다. 이 필드는 Grafana Cloud에서 수정되지 않도록 [보호](../index.md)됩니다. |
| Topic | 메시지를 보낼 토픽입니다. |

### 선택적 설정

| 옵션 | 설명 |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Message format | `json`(기본값)으로 설정하면 알림 메시지가 [기본 JSON 페이로드](#default-json-payload)를 사용합니다. <br/> `text`로 설정하면 알림 메시지를 완전히 사용자 지정할 수 있습니다. |
| Message | **Message format** 옵션에 따라 다릅니다. <br/> `json` 형식에서는 [기본 JSON 페이로드](#default-json-payload)의 `message` 필드만 정의합니다. <br/> `text` 형식에서는 [전체 사용자 지정 페이로드](#custom-payload)를 정의합니다. <br/> 이 필드는 [알림 템플릿](../../template-notifications/index.md)을 지원합니다. |
| Client ID | MQTT 브로커에 연결할 때 사용할 클라이언트 ID입니다. 비어 있으면 무작위 클라이언트 ID가 사용됩니다. |
| Username | MQTT 브로커에 연결할 때 사용할 사용자 이름입니다. |
| Password | MQTT 브로커에 연결할 때 사용할 비밀번호입니다. |
| QoS | 메시지를 보낼 때 사용할 서비스 품질입니다. 옵션은 `At most once`, `At least once`, `Exactly once`입니다. |
| Retain | true로 설정하면 브로커가 메시지를 보존합니다. |
| TLS | CA 인증서, 클라이언트 인증서, 클라이언트 키를 포함한 TLS 설정 옵션과 인증서 검증 비활성화 옵션입니다. |
| Disable resolved message | 경보가 해결될 때 알림을 보내지 않으려면 이 옵션을 활성화합니다. |

## 기본 JSON 페이로드

**Message format** 옵션이 `json`(기본값)이면 페이로드는 다음 예제와 같습니다.

```json
{
  "receiver": "My MQTT integration",
  "status": "firing",
  "orgId": 1,
  "alerts": [
    {
      "status": "firing",
      "labels": {
        "alertname": "High memory usage",
        "team": "blue",
        "zone": "us-1"
      },
      "annotations": {
        "description": "The system has high memory usage",
        "runbook_url": "https://myrunbook.com/runbook/1234",
        "summary": "This alert was triggered for zone us-1"
      },
      "startsAt": "2021-10-12T09:51:03.157076+02:00",
      "endsAt": "0001-01-01T00:00:00Z",
      "generatorURL": "https://play.grafana.org/alerting/1afz29v7z/edit",
      "fingerprint": "c6eadffa33fcdf37",
      "silenceURL": "https://play.grafana.org/alerting/silence/new?alertmanager=grafana&matchers=alertname%3DT2%2Cteam%3Dblue%2Czone%3Dus-1",
      "dashboardURL": "",
      "panelURL": "",
      "values": {
        "B": 44.23943737541908,
        "C": 1
      }
    },
    {
      "status": "firing",
      "labels": {
        "alertname": "High CPU usage",
        "team": "blue",
        "zone": "eu-1"
      },
      "annotations": {
        "description": "The system has high CPU usage",
        "runbook_url": "https://myrunbook.com/runbook/1234",
        "summary": "This alert was triggered for zone eu-1"
      },
      "startsAt": "2021-10-12T09:56:03.157076+02:00",
      "endsAt": "0001-01-01T00:00:00Z",
      "generatorURL": "https://play.grafana.org/alerting/d1rdpdv7k/edit",
      "fingerprint": "bc97ff14869b13e3",
      "silenceURL": "https://play.grafana.org/alerting/silence/new?alertmanager=grafana&matchers=alertname%3DT1%2Cteam%3Dblue%2Czone%3Deu-1",
      "dashboardURL": "",
      "panelURL": "",
      "values": {
        "B": 44.23943737541908,
        "C": 1
      }
    }
  ],
  "groupLabels": {},
  "commonLabels": {
    "team": "blue"
  },
  "commonAnnotations": {},
  "externalURL": "https://play.grafana.org/",
  "version": "1",
  "groupKey": "{}:{}",
  "message": "**Firing**\n\nLabels:\n - alertname = T2\n - team = blue\n - zone = us-1\nAnnotations:\n - description = This is the alert rule checking the second system\n - runbook_url = https://myrunbook.com\n - summary = This is my summary\nSource: https://play.grafana.org/alerting/1afz29v7z/edit\nSilence: https://play.grafana.org/alerting/silence/new?alertmanager=grafana&matchers=alertname%3DT2%2Cteam%3Dblue%2Czone%3Dus-1\n\nLabels:\n - alertname = T1\n - team = blue\n - zone = eu-1\nAnnotations:\nSource: https://play.grafana.org/alerting/d1rdpdv7k/edit\nSilence: https://play.grafana.org/alerting/silence/new?alertmanager=grafana&matchers=alertname%3DT1%2Cteam%3Dblue%2Czone%3Deu-1\n"
}
```

### 본문

**Message format** 옵션이 `json`(기본값)이면 페이로드에 다음 필드가 포함됩니다.

| 키 | 타입 | 설명 |
| ------------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `receiver` | string | 수신 지점의 이름 |
| `status` | string | 경보의 현재 상태로, `firing` 또는 `resolved` |
| `orgId` | number | 페이로드와 관련된 조직의 ID |
| `alerts` | [alerts](#alert-object) 배열 | 트리거된 경보 |
| `groupLabels` | object | 그룹화에 사용되는 레이블로, 문자열 키를 문자열 값에 매핑한 맵 |
| `commonLabels` | object | 모든 경보에 공통된 레이블로, 문자열 키를 문자열 값에 매핑한 맵 |
| `commonAnnotations` | object | 모든 경보에 공통된 어노테이션으로, 문자열 키를 문자열 값에 매핑한 맵 |
| `externalURL` | string | 이 webhook을 보내는 Grafana 인스턴스의 외부 URL |
| `version` | string | 페이로드의 버전 |
| `groupKey` | string | 그룹화에 사용되는 키 |
| `message` | string | **Message**(**선택적 설정**)에 설정된 사용자 지정 메시지. <br/> [알림 템플릿](../../template-notifications/index.md)을 지원하며, 출력은 문자열 형식입니다. |

!!! note

    `json` **Message format**을 사용하는 경우 JSON 페이로드의 **message** 필드만 사용자 지정할 수 있으며 출력은 문자열 형식입니다.

    전체 페이로드를 텍스트나 JSON 형식으로 사용자 지정하려면 `text` 형식을 사용하고 [사용자 지정 페이로드](#custom-payload)를 정의하세요.

### Alert 객체

Alert 객체는 [`alerts` 필드](#body)에서 제공하는 대로 알림 그룹에 포함된 경보를 나타냅니다.

| 키 | 타입 | 설명 |
| -------------- | ------ | ----------------------------------------------------------------------------------- |
| `status` | string | 경보의 현재 상태로, `firing` 또는 `resolved`. |
| `labels` | object | 이 경보에 속한 레이블로, 문자열 키를 문자열 값에 매핑한 맵. |
| `annotations` | object | 이 경보에 속한 어노테이션으로, 문자열 키를 문자열 값에 매핑한 맵. |
| `startsAt` | string | 경보의 시작 시간. |
| `endsAt` | string | 경보의 종료 시간. 해결되지 않은 경우 기본값은 `0001-01-01T00:00:00Z`입니다. |
| `values` | object | 현재 상태를 트리거한 값. |
| `generatorURL` | string | Grafana UI에 있는 경보 규칙의 URL. |
| `fingerprint` | string | 레이블 핑거프린트. 레이블이 같은 경보는 핑거프린트도 같습니다. |
| `silenceURL` | string | Grafana UI에서 경보 규칙을 사일런스하는 URL. |
| `dashboardURL` | string | 경보에 Dashboard UID 어노테이션이 있는 경우 Grafana 대시보드에 대한 링크. |
| `panelURL` | string | 경보에 Panel ID 어노테이션이 있는 경우 패널에 대한 링크. |
| `imageURL` | string | 이 알림을 만든 규칙에 할당된 패널의 스크린샷 URL. |

## 사용자 지정 페이로드

**Message format** 옵션을 `text`로 설정하면 MQTT 메시지의 전체 페이로드를 사용자 지정할 수 있습니다.

이 모드에서는 **Message** 옵션이 전체 페이로드를 정의합니다. [알림 템플릿](../../template-notifications/index.md)을 지원하며 일반 텍스트, JSON 또는 모든 사용자 지정 형식으로 알림 메시지를 생성할 수 있습니다.

일반 텍스트나 JSON 메시지를 생성하는 템플릿의 예는 [알림 템플릿 예제](../../template-notifications/examples.md)를 참고하세요.
