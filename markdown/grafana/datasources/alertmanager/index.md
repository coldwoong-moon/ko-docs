<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/alertmanager/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Alertmanager 데이터 소스

Grafana에는 Prometheus와 Grafana Mimir의 Alertmanager 구현에 대한 지원이 내장되어 있습니다. Alertmanager 데이터 소스를 추가한 후 [Grafana 경보](../../alerting/index.md)의 **Choose Alertmanager** 드롭다운을 사용하여 사일런스, 연락처, 알림 정책 같은 Alertmanager 리소스를 보고 관리할 수 있습니다. Alertmanager가 Grafana 관리형 경보를 받도록 활성화할 수도 있습니다.

## Alertmanager 구현

이 데이터 소스는 다음 Alertmanager 구현을 지원합니다. 데이터 소스의 **Settings** 페이지에서 구현을 지정할 수 있습니다.

| 구현 | 사일런스 | 연락처 | 알림 정책 | 템플릿 |
| ------------------- | ---------- | -------------- | --------------------- | ---------- |
| **Mimir**(기본값) | 읽기/쓰기 | 읽기/쓰기 | 읽기/쓰기 | 읽기/쓰기 |
| **Cortex** | 읽기/쓰기 | 읽기/쓰기 | 읽기/쓰기 | 읽기/쓰기 |
| **Prometheus** | 읽기/쓰기 | 읽기 전용 | 읽기 전용 | 읽기 전용 |

Prometheus 구현을 사용하면 Grafana 경보 UI에서 사일런스를 관리할 수 있습니다. Prometheus Alertmanager API가 연락처, 알림 정책, 템플릿에 대한 쓰기 작업을 지원하지 않으므로 이러한 리소스는 읽기 전용입니다.

## 데이터 소스 설정하기

Alertmanager 데이터 소스를 추가하고 설정하려면 다음 단계를 완료합니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. Your connections에서 **Data sources**를 클릭합니다.
1. 검색창에 `Alertmanager`를 입력합니다.
1. **Alertmanager**를 클릭합니다.

    데이터 소스의 **Settings** 탭이 표시됩니다.

1. 데이터 소스의 기본 설정 옵션을 설정합니다.

    | 이름 | 설명 |
    | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
    | **Name** | 데이터 소스를 가리키는 데 사용할 이름을 설정합니다. |
    | **Default** | 새 패널과 쿼리에 이 데이터 소스가 미리 선택되는지 설정합니다. |
    | **Alertmanager Implementation** | Alertmanager 구현입니다. **Mimir**, **Cortex,** **Prometheus**가 지원됩니다. |
    | **Receive Grafana Alerts** | 활성화하면 Alertmanager가 Grafana 관리형 경보를 받을 수 있습니다. **중요:** Grafana 경보 설정 페이지에서 해당 Alertmanager의 경보 수신이 활성화된 경우에만 작동합니다. |
    | **HTTP URL** | `https://alertmanager.example.org:9093` 같은 Alertmanager 인스턴스의 HTTP 프로토콜, IP, 포트를 설정합니다. |
    | **Access** | **Server** 접근 모드만 작동합니다. |

### 인증

이 데이터 소스는 기본 인증과 TLS를 포함한 모든 표준 Grafana HTTP 인증 방법을 지원합니다. Grafana에서 SigV4 인증이 전역으로 활성화되어 있으면 이 데이터 소스에서도 사용할 수 있습니다.

인증 옵션과 연결 설정에 대한 자세한 내용은 [데이터 소스 관리](../../administration/data-source-management/index.md)를 참고하세요.

### 연결 확인하기

**Save & test**를 클릭하여 연결을 확인합니다. 연결에 성공하면 `Health check passed.`가 반환됩니다.

!!! note

    Mimir 구현을 사용하고 있고 Mimir Alertmanager가 아직 설정되지 않았다면 상태 확인이 여전히 통과할 수 있습니다. 이는 Mimir가 지연 설정 모드로 실행 중일 때 예상되는 동작입니다.

## 데이터 소스 프로비저닝하기

설정 파일이나 Terraform을 사용하여 Alertmanager 데이터 소스를 프로비저닝할 수 있습니다.

두 방법 모두에서 사용되는 `jsonData` 필드는 다음과 같습니다.

| 필드 | 설명 |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `implementation` | Alertmanager 구현입니다. 지원되는 값: `mimir`, `cortex`, `prometheus`. 기본값은 `mimir`입니다. |
| `handleGrafanaManagedAlerts` | `true`이면 이 Alertmanager가 Grafana 관리형 경보를 받습니다. Grafana UI의 **Alerting** > **Administration**에서 경보 전달도 활성화해야 합니다. |

### 설정 파일

자세한 내용은 [데이터 소스 프로비저닝](../../administration/provisioning/index.md#data-sources)을 참고하세요.

```yaml
apiVersion: 1

datasources:
  - name: Alertmanager
    type: alertmanager
    url: http://localhost:9093
    access: proxy
    jsonData:
      implementation: prometheus
      handleGrafanaManagedAlerts: false
    basicAuth: true
    basicAuthUser: <USERNAME>
    secureJsonData:
      basicAuthPassword: <PASSWORD>
```

### Terraform

Terraform으로 데이터 소스를 프로비저닝하려면 [`grafana_data_source` 리소스](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/data_source)를 사용합니다.

```hcl
resource "grafana_data_source" "alertmanager" {
  name = "Alertmanager"
  type = "alertmanager"
  url  = "http://localhost:9093"

  json_data_encoded = jsonencode({
    implementation            = "prometheus"
    handleGrafanaManagedAlerts = false
  })
}
```

사용 가능한 모든 설정 옵션은 [Grafana 프로바이더 데이터 소스 리소스 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/data_source)를 참고하세요.

## Alertmanager 데이터 소스 문제 해결

이 섹션에서는 Alertmanager 데이터 소스를 설정하거나 사용할 때 발생하는 일반적인 문제를 다룹니다.

### "Health check failed."

**증상:**

- **Save & test**가 `Health check failed.`를 반환합니다.
- Alertmanager URL에 연결할 수 없거나 예상치 못한 응답을 반환할 수 있습니다.

**가능한 원인과 해결 방법:**

| 원인 | 해결 방법 |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 잘못된 URL | URL이 Alertmanager 인스턴스를 가리키고 올바른 프로토콜, 호스트, 포트를 포함하는지 확인합니다(예: `http://localhost:9093`). |
| 네트워크 또는 방화벽 문제 | Grafana 서버가 Alertmanager 엔드포인트에 연결할 수 있는지 확인합니다. 방화벽 규칙과 DNS 확인을 점검합니다. |
| 잘못된 구현이 선택됨 | 구현 유형을 변경했다면 연결을 다시 테스트합니다. 아래의 구현 불일치 오류를 참고하세요. |
| 잘못된 자격 증명 | 기본 인증이 활성화되어 있으면 사용자 이름과 비밀번호가 올바른지 확인합니다. |

### "It looks like you have chosen Prometheus implementation, but detected a Mimir or Cortex endpoint."

**증상:**

- **Alertmanager Implementation**이 **Prometheus**로 설정되어 있으면 이 메시지와 함께 **Save & test**가 실패합니다.

**해결 방법:**

입력한 URL은 Prometheus가 아니라 Mimir 또는 Cortex Alertmanager 엔드포인트입니다. **Alertmanager Implementation**을 **Mimir** 또는 **Cortex**로 변경하고 **Save & test**를 다시 클릭합니다.

### "It looks like you have chosen a Mimir or Cortex implementation, but detected a Prometheus endpoint."

**증상:**

- **Alertmanager Implementation**이 **Mimir** 또는 **Cortex**로 설정되어 있으면 이 메시지와 함께 **Save & test**가 실패합니다.

**해결 방법:**

입력한 URL은 Prometheus Alertmanager 엔드포인트입니다. **Alertmanager Implementation**을 **Prometheus**로 변경하고 **Save & test**를 다시 클릭합니다.

### Grafana 관리형 경보가 수신되지 않음

**증상:**

- Grafana 관리형 경보 인스턴스가 이 Alertmanager에 나타나지 않습니다.
- 데이터 소스 설정에서 **Receive Grafana Alerts** 토글이 활성화되어 있지만 경보가 도착하지 않습니다.

**해결 방법:**

데이터 소스에서 **Receive Grafana Alerts**를 활성화하는 것만으로는 충분하지 않습니다. Grafana UI의 **Alerting** > **Administration**에서 경보 전달도 활성화해야 합니다. Grafana 관리형 경보가 이 Alertmanager로 전달되려면 두 설정이 모두 켜져 있어야 합니다.

### 연락처와 알림 정책이 읽기 전용임

**증상:**

- Grafana 경보 UI에서 연락처, 알림 정책, 템플릿을 볼 수는 있지만 편집할 수 없습니다.

**원인:**

**Prometheus** 구현을 사용하고 있습니다. Prometheus Alertmanager API는 이러한 리소스에 대한 쓰기 작업을 지원하지 않습니다.

**해결 방법:**

연락처와 알림 정책에 대한 전체 읽기/쓰기 접근이 필요하면 **Mimir** 또는 **Cortex** Alertmanager로 전환하고 **Alertmanager Implementation** 설정을 업데이트합니다.

## 관련 자료

- [Grafana 경보](../../alerting/index.md)
- [외부 Alertmanager 설정하기](../../alerting/set-up/configure-alertmanager/index.md)
- [Prometheus Alertmanager 문서](https://prometheus.io/docs/alerting/latest/alertmanager/)
- [Grafana Mimir 문서](https://grafana.com/docs/mimir/latest/)
- [Grafana 커뮤니티 포럼](https://community.grafana.com/)
