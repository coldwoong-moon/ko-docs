<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/configure-notifications/template-notifications/images-in-notifications/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 알림에서 이미지 사용하기

!!! note

    Grafana Cloud 사용자는 [Cloud Portal에서 지원 티켓을 열어](https://grafana.com/profile/org#support) 이 기능을 요청할 수 있습니다.

알림의 이미지는 경보와 연결된 패널의 스크린샷을 포함하여 경보 알림의 수신자가 경보가 발생하거나 해결된 이유를 더 잘 이해하도록 돕습니다.

!!! note

    이 기능은 Mimir나 Loki에서, 또는 Grafana가 Prometheus Alertmanager 같은 다른 Alertmanager로 경보를 보내도록 설정된 경우에는 지원되지 않습니다.

경보가 발생하거나 해결되면 Grafana는 경보와 연결된 패널의 스크린샷을 찍습니다. 이는 규칙의 Dashboard UID와 Panel ID 어노테이션으로 결정됩니다. Grafana는 패널과 연결되지 않은 경보의 스크린샷을 찍을 수 없습니다.

Grafana는 각 경보마다 최대 두 개의 스크린샷을 찍습니다. 경보가 발생할 때 한 번, 경보가 해결될 때 다시 한 번입니다. 경보가 지속되는 동안 스크린샷을 다시 찍지는 않습니다. 대신 Grafana에서 패널을 열어 실시간으로 데이터를 추적해야 합니다. 또한 알림 정책에서 경보가 그룹화되는 방식에 따라 Grafana가 같은 패널의 스크린샷이 여러 개 있는 알림을 보낼 수 있습니다. 이는 스크린샷을 찍는 시점에 Grafana가 경보의 그룹화 방식을 알지 못하므로, 보수적으로 모든 경보에 대해 스크린샷을 찍기 때문입니다.

스크린샷을 찍은 후 Grafana는 Amazon S3, Azure Blob Storage 또는 Google Cloud Storage 같은 클라우드 스토리지 서비스에 업로드하거나, 내부 웹 서버에 업로드하거나, Slack처럼 알림을 받는 서비스에 업로드할 수 있습니다. 어떤 옵션을 선택해야 하는지는 Grafana를 관리하는 방식과 사용하는 통합에 따라 다릅니다. 이에 대한 자세한 내용은 요구 사항에서 확인할 수 있습니다.

수신 지점 목록과 알림의 이미지 지원 여부는 이 페이지 끝에 있는 표를 참고하세요.

## 요구 사항

1. 알림에서 이미지를 사용하려면 Grafana OSS와 Enterprise가 [Grafana 이미지 렌더러](https://github.com/grafana/grafana-image-renderer/) 서비스를 사용하도록 설정되어 있어야 합니다.

2. 스크린샷을 찍으면 Grafana가 클라우드 스토리지 서비스에 스크린샷을 업로드하도록 설정되어 있더라도 [data][paths] 폴더에 저장됩니다. Grafana에 이 폴더에 대한 쓰기 권한이 있어야 하며, 그렇지 않으면 스크린샷을 디스크에 저장할 수 없고 실패한 스크린샷 시도마다 오류가 기록됩니다.

3. Discord, 이메일, Pushover, Slack 또는 Telegram으로 경보를 보내는 경우가 아니라면 클라우드 스토리지 서비스를 사용해야 합니다. 이러한 통합은 이메일에 스크린샷을 포함하거나 알림에 스크린샷을 첨부하는 것을 지원하지만, 다른 통합은 클라우드 스토리지 버킷에 업로드된 스크린샷을 링크해야 합니다. 클라우드 스토리지 서비스가 설정된 경우 두 방식을 모두 지원하는 통합은 알림에 스크린샷을 포함하거나 첨부하는 대신 클라우드 스토리지 버킷의 스크린샷을 링크합니다.

4. Amazon S3, Azure Blob Storage 또는 Google Cloud Storage 같은 클라우드 스토리지 서비스에 스크린샷을 업로드하고, 버킷의 스크린샷에 접근하려면 인증, VPN 로그인 또는 회사 네트워크 접속이 필요한 경우, 일부 서비스는 자체 CDN을 사용하도록 URL을 재작성하므로 모든 인스턴트 메시징 및 커뮤니케이션 플랫폼에서 이미지 미리 보기가 작동하지는 않을 수 있습니다. 이런 경우 [이미지 업로드를 지원하는 통합](#supported-contact-points)을 사용하거나 [알림의 이미지를 완전히 비활성화](#configuration)하는 것을 권장합니다.

5. 클라우드 스토리지 서비스에 스크린샷을 업로드할 때 Grafana는 이미지마다 무작위 20자(Azure Blob Storage의 경우 30자) 파일 이름을 사용합니다. 따라서 URL을 추측하기는 어렵지만 불가능하지는 않습니다.

6. Grafana는 클라우드 스토리지에서 스크린샷을 삭제하지 않습니다. 1개월이 지난 스크린샷을 삭제하도록 클라우드 스토리지 서비스에 보존 정책을 설정하는 것을 권장합니다.

7. Grafana가 내부 웹 서버에 스크린샷을 업로드하도록 설정되어 있고 Grafana에 접근하려면 VPN 로그인이나 회사 네트워크 접속이 필요한 경우, 일부 서비스는 자체 CDN을 사용하도록 URL을 재작성하므로 모든 인스턴트 메시징 및 커뮤니케이션 플랫폼에서 이미지 미리 보기가 작동하지는 않을 수 있습니다. 이런 경우 [이미지 업로드를 지원하는 통합](#supported-contact-points)을 사용하거나 [알림의 이미지를 완전히 비활성화](#configuration)하는 것을 권장합니다.

8. Grafana는 내부 웹 서버에 업로드된 스크린샷을 삭제하지 않습니다. 일정 시간이 지난 후 `static_root_path/images/attachments`에서 스크린샷을 삭제하려면 CRON 작업을 설정하는 것을 권장합니다.

9. 알림에서 이미지의 수와 크기 또는 배치를 조정할 수 없습니다.

## 설정

!!! note

    Grafana Cloud 사용자는 [Cloud Portal에서 지원 티켓을 열어](https://grafana.com/profile/org#support) 이 기능을 요청할 수 있습니다.

이미지 렌더러 서비스를 사용하도록 Grafana를 설정한 후 `[unified_alerting.screenshots]`의 `capture`를 `true`로 설정합니다.

    # Enable screenshots in notifications. You must have either installed the Grafana image rendering
    # plugin, or set up Grafana to use a remote rendering service.
    # For more information on configuration options, refer to [rendering].
    capture = false

스크린샷을 클라우드 스토리지에 업로드해야 하는 경우 `upload_external_image_storage`도 `true`로 설정해야 합니다.

    # Uploads screenshots to the local Grafana server or remote storage such as Azure, S3 and GCS. Please
    # see [external_image_storage] for further configuration options. If this option is false, screenshots
    # are persisted to disk for up to temp_data_lifetime.
    upload_external_image_storage = false

변경 사항을 적용하려면 Grafana를 다시 시작합니다.

## 고급 설정

`max_concurrent_screenshots`는 `concurrent_render_request_limit`보다 작거나 같게 설정하는 것을 권장합니다. `max_concurrent_screenshots`와 `concurrent_render_request_limit`의 기본값은 모두 `5`입니다.

    # The maximum number of screenshots that can be taken at the same time. This option is different from
    # concurrent_render_request_limit as max_concurrent_screenshots sets the number of concurrent screenshots
    # that can be taken at the same time for all firing alerts where as concurrent_render_request_limit sets
    # the total number of concurrent screenshots across all Grafana services.
    max_concurrent_screenshots = 5

## 지원되는 수신 지점

Grafana는 다양한 수신 지점을 지원하며 알림의 이미지 지원 정도는 수신 지점마다 다릅니다. 아래 표에는 Grafana에서 지원되는 모든 수신 지점의 목록과, 수신 서비스에 스크린샷을 업로드하는 기능 및 클라우드 스토리지 서비스에 업로드된 스크린샷을 참조하는 기능의 지원 여부가 나와 있습니다.

| 이름 | 디스크에서 업로드 | 클라우드 스토리지에서 참조 |
| ----------------------- | ---------------------------------------------------------- | -------------------------------------------------------- |
| DingDing | 아니요 | 아니요 |
| Discord | 예(알림당 최대 10개) | 예(알림당 최대 10개) |
| Email | 예(이메일에 포함) | 예 |
| Google Chat | 아니요 | 예 |
| Kafka | 아니요 | 아니요 |
| Line | 아니요 | 아니요 |
| MQTT | 아니요 | 아니요 |
| Microsoft Teams | 아니요 | 예 |
| Opsgenie | 아니요 | 예 |
| PagerDuty | 아니요 | 예 |
| Prometheus Alertmanager | 아니요 | 아니요 |
| Pushover | 예(알림당 최대 1개) | 아니요 |
| Sensu Go | 아니요 | 아니요 |
| Slack | 예(봇 토큰 사용 시, 알림당 최대 5개) | 예(webhook 사용 시, 알림당 최대 1개) |
| Telegram | 예 | 아니요 |
| Threema | 아니요 | 아니요 |
| VictorOps | 아니요 | 아니요 |
| Webhook | 아니요 | 예 |

## 제한 사항

- 이 기능은 Mimir나 Loki에서, 또는 Grafana가 Prometheus Alertmanager 같은 다른 Alertmanager로 경보를 보내도록 설정된 경우에는 지원되지 않습니다.
- 이 기능은 이메일 알림에서 사용자 지정 템플릿을 사용하는 경우 지원되지 않습니다.
- 여러 수신 지점은 알림당 최대 하나의 이미지를 지원합니다. 이 경우 알림마다 첫 번째 이미지만 수신 서비스에 업로드되거나 클라우드 스토리지에서 참조됩니다.
- 단일 알림에 여러 경보가 전송되면 각 경보마다 스크린샷이 포함될 수 있습니다. 이미지가 표시되는 순서는 무작위입니다.
- Amazon S3, Azure Blob Storage 또는 Google Cloud Storage 같은 클라우드 스토리지 서비스에 스크린샷을 업로드하고, 버킷의 스크린샷에 접근하려면 인증, VPN 로그인 또는 회사 네트워크 접속이 필요한 경우, 일부 서비스는 자체 CDN을 사용하도록 URL을 재작성하므로 모든 인스턴트 메시징 및 커뮤니케이션 플랫폼에서 이미지 미리 보기가 작동하지는 않을 수 있습니다.

## 문제 해결

알림에 이미지를 보내도록 Grafana를 설정했지만 여전히 이미지 없이 알림이 수신된다면 다음 문제 해결 단계를 따르세요.

1. 안내에 따라 알림의 이미지가 설정되었는지 확인합니다.
2. Grafana에서 디버그 로깅을 활성화하고 로거가 `ngalert.image`인 로그를 찾습니다.
3. 경보가 대시보드와 연결되어 있지 않으면 `Cannot take screenshot for alert rule as it is not associated with a dashboard` 로그가 있습니다.
4. 경보가 대시보드와 연결되어 있지만 대시보드의 패널과 연결되어 있지 않으면 `Cannot take screenshot for alert rule as it is not associated with a panel` 로그가 있습니다.
5. 잘못된 설정이나 이미지 렌더링 문제로 인해 이미지를 찍을 수 없으면 Dashboard UID, Panel ID, 오류 메시지가 포함된 `Failed to take an image` 로그가 있습니다.
6. 수신 지점이 알림의 이미지를 지원하는지, 그리고 수신 서비스에 이미지를 업로드하는 것과 클라우드 스토리지 서비스에 업로드된 이미지를 참조하는 것 중 무엇을 지원하는지 확인합니다.

## 모니터링

Grafana는 알림의 이미지에 대한 성능과 실패율을 관찰할 수 있는 다음 메트릭을 제공합니다.
예를 들어 예상 시간(10초) 안에 스크린샷을 찍지 못하면 `grafana_screenshot_failures_total` 카운터가 업데이트됩니다.

- `grafana_alerting_image_cache_hits_total`
- `grafana_alerting_image_cache_misses_total`
- `grafana_screenshot_duration_seconds`
- `grafana_screenshot_failures_total`
- `grafana_screenshot_successes_total`
- `grafana_screenshot_upload_failures_total`
- `grafana_screenshot_upload_successes_total`
