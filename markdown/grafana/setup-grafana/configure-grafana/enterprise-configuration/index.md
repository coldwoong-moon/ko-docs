<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/enterprise-configuration/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana Enterprise 설정하기

이 페이지에서는 `.ini` 설정 파일이나 환경 변수로 지정할 수 있는 Grafana Enterprise 전용 설정 옵션을 설명합니다. 사용 가능한 설정 옵션에 대한 자세한 내용은 [설정](../index.md)을 참고하세요.

## [enterprise]

### license_path

Grafana Enterprise 라이선스 파일의 로컬 파일 시스템 경로입니다.
기본값은 `<paths.data>/license.jwt`입니다.

### license_text

라이선스의 텍스트 표현(즉, 라이선스 파일의 내용)으로 설정하면 Grafana가 주어진 라이선스를 평가하여 인스턴스에 적용합니다.

### auto_refresh_license

활성화하면 Grafana가 라이선스와 사용량 통계를 라이선스 발급자에게 전송합니다. 발급자 측에서 라이선스의 사용자 수나 기간이 업데이트되었다면 Grafana 인스턴스가 새 조건으로 자동 업데이트됩니다. 기본값은 `true`입니다.

!!! note

    라이선스는 하루에 한 번만 자동으로 업데이트됩니다. 라이선스 조건을 즉시 업데이트하려면 Grafana UI를 사용하여 라이선스 토큰을 갱신하세요.

### license_validation_type

`aws`로 설정하면 Grafana는 Grafana Labs 대신 Amazon Web Services(AWS)로 라이선스 상태를 검증합니다. AWS Marketplace에서 Enterprise 라이선스를 구매한 경우에만 이 설정을 사용하세요. 기본값은 비어 있으며, 이는 Grafana Enterprise가 기본적으로 Grafana Labs가 발급한 라이선스를 사용하여 검증한다는 뜻입니다. AWS가 발급한 라이선스에 대한 자세한 내용은 [AWS Marketplace를 통해 구매한 Grafana Enterprise 라이선스 활성화하기](../../../administration/enterprise-licensing/activate-aws-marketplace-license/index.md)를 참고하세요.

## [white_labeling]

### app_title

애플리케이션 제목을 재정의하려면 회사 이름으로 설정합니다.

### login_logo

로그인 로고를 재정의하려면 전체 URL로 설정합니다.

### login_background

로그인 배경을 재정의하려면 전체 CSS background 표현식으로 설정합니다. 예:

```bash
[white_labeling]
login_background = url(http://www.bhmpics.com/wallpapers/starfield-1920x1080.jpg)
```

### menu_logo

메뉴 로고를 재정의하려면 전체 URL로 설정합니다.

### fav_icon

파비콘(브라우저 탭에 표시되는 아이콘)을 재정의하려면 전체 URL로 설정합니다.

### apple_touch_icon

Apple/iOS 아이콘을 재정의하려면 전체 URL로 설정합니다.

### hide_edition

바닥글에 Grafana 에디션이 표시되지 않게 하려면 `true`로 설정합니다.

### footer_links

여기에 사용할 링크 ID를 나열합니다. Grafana는 일치하는 링크 설정을 찾습니다. 링크 ID는 공백으로 구분해야 하며 ID 자체에는 공백이 없어야 합니다.

## [usage_insights.export]

[사용 로그를 내보내면](../../configure-security/export-logs.md) 로그를 직접 쿼리하고 대시보드 오류, 가장 활발한 조직, 가장 많이 사용한 상위 10개 쿼리 등 가장 중요한 정보의 대시보드를 만들 수 있습니다.

### enabled

사용 인사이트 내보내기 기능을 활성화합니다.

### storage

스토리지 유형을 지정합니다. 기본값은 `loki`입니다.

## [usage_insights.export.storage.loki]

### type

Loki에 사용할 통신 프로토콜을 `grpc` 또는 `http`로 설정합니다. 기본값은 `grpc`입니다.

### url

Loki에 로그를 쓰기 위한 주소를 설정합니다(형식은 host:port여야 합니다).

### tls

Loki에 연결할 때 TLS(Transport Layer Security) 프로토콜을 활성화할지 결정합니다. 기본값은 true입니다.

### tenant_id

Loki 통신을 위한 테넌트 ID를 설정합니다. 기본적으로 비활성화되어 있습니다. [멀티 테넌트 모드](https://grafana.com/docs/loki/latest/operations/multi-tenancy/)로 실행 중인 Loki와 상호 작용하려면 테넌트 ID가 필요합니다.

### batch_wait_duration

이벤트 배치와 함께 Loki에 요청을 보내기 전에 기다리는 시간입니다. 기간 형식을 사용합니다(예: 5s, 1m). 기본값은 5s입니다.

`batch_wait_duration`과 `batch_size_bytes` 중 먼저 충족되는 조건에 따라 배치가 Loki로 전송됩니다.

대기 시간이 매우 길고 `batch_size_bytes`가 매우 크면 이벤트가 전송되는 데 오래 걸릴 수 있습니다.

### batch_size_bytes

Loki로 보내기 전에 단일 배치에 누적할 이벤트의 양(바이트)입니다. 기본값은 100KiB입니다.

`batch_wait_duration`과 `batch_size_bytes` 중 먼저 충족되는 조건에 따라 배치가 Loki로 전송됩니다.

항상 `batch_wait_duration`을 기다리게 하려면 이 값을 매우 큰 수로 설정하세요.

## [analytics.summaries]

### buffer_write_interval

대시보드 사용 통계 버퍼를 데이터베이스에 쓰는 간격입니다.

### buffer_write_timeout

대시보드 사용 통계 버퍼를 데이터베이스에 쓸 때의 타임아웃입니다.

### rollup_interval

대시보드별 사용 요약의 롤업을 시도하는 간격입니다. 최대 하루에 한 번만 롤업됩니다.

### rollup_timeout

대시보드별 사용 요약의 롤업을 시도할 때의 타임아웃입니다.

## [analytics.views]

### recent_users_age

최근 활성 사용자로 보는 기간입니다.

## [reporting]

### enabled

보고 기능을 활성화하거나 비활성화합니다. 비활성화하면 보고서가 생성되지 않으며 UI가 숨겨집니다. 기본적으로 보고 기능은 활성화되어 있습니다(`true`).

### rendering_timeout

PDF 생성, 보고서 이메일에 포함되는 대시보드 이미지 생성, 첨부 CSV 파일 생성 등 보고 기능 렌더링 요청의 타임아웃입니다. 기본값은 30초(`30s`)입니다.

### concurrent_render_limit

렌더링 서비스에 대한 최대 동시 호출 수입니다. 기본값은 `4`입니다.

### image_scale_factor

이미지 렌더링의 배율입니다. 모니터 해상도에는 `2`로 충분하며, 인쇄물에는 `4`가 더 좋습니다. 값을 높이면 성능과 메모리에 영향을 줍니다. 기본값은 `2`입니다.

### max_attachment_size_mb

보고서 이메일 첨부 파일의 최대 파일 크기를 메가바이트 단위로 설정합니다. 기본값은 `10`입니다.

### fonts_path

글꼴 파일이 있는 디렉터리의 경로입니다.

### font_regular

일반 스타일 TrueType 글꼴 파일의 이름입니다. 기본값은 `DejaVuSansCondensed.ttf`입니다.

### font_bold

굵은 스타일 TrueType 글꼴 파일의 이름입니다.

### font_italic

기울임꼴 스타일 TrueType 글꼴 파일의 이름입니다. 기본값은 `DejaVuSansCondensed-Oblique.ttf`입니다.

### font_min_text_size

Grafana가 글꼴을 렌더링할 때 사용하는 최소 픽셀 크기입니다. 기본값은 `4`입니다.

### max_request_retries

PDF 생성, 보고서 이메일에 포함되는 대시보드 이미지 생성, 첨부 CSV 파일 생성 등 보고 기능 렌더링 요청이 오류를 반환하기 전에 재시도되는 최대 횟수입니다. 기본값은 `0`이며, 이는 비활성화되어 있다는 뜻입니다.

### allowed_domains

보고서를 받을 수 있는 도메인입니다. 모든 도메인을 허용하려면 별표(`*`)를 사용합니다. 여러 도메인을 허용하려면 쉼표로 구분된 목록을 사용합니다. 예: `allowed_domains = grafana.com`, example.org. 기본값은 `*`입니다.

## [auditing]

[감사](../../configure-security/audit-grafana.md)를 사용하면 Grafana 인스턴스의 중요한 변경 사항을 추적할 수 있습니다. 기본적으로 감사 로그는 파일에 기록되지만, 감사 기능은 로그를 Loki로 직접 보내는 것도 지원합니다.

### enabled

감사 기능을 활성화합니다. 기본값은 false입니다.

### loggers

활성화된 로거의 목록입니다.

### log_dashboard_content

로그에 대시보드 내용(요청 또는 응답 필드)을 유지합니다. 이 설정은 로그 크기를 크게 늘릴 수 있습니다.

### log_datasource_query_request_body

데이터 소스 쿼리의 요청 본문을 기록할지 여부입니다. 이 설정은 로그 크기를 크게 늘릴 수 있습니다. 기본적으로 비활성화되어 있습니다.

### log_datasource_query_response_body

데이터 소스 쿼리의 응답 본문을 기록할지 여부입니다. 이 설정은 로그 크기를 크게 늘릴 수 있습니다. 기본적으로 비활성화되어 있습니다.

### verbose

모든 요청을 기록하고 요청과 응답 본문을 유지합니다. 이 설정은 로그 크기를 크게 늘릴 수 있습니다.

### log_all_status_codes

2xx, 3xx, 401, 403, 500 응답이 있는 요청만 기록하려면 false로 설정합니다.

### max_response_size_bytes

기록할 최대 응답 본문 크기(바이트)입니다. 감사로 인한 메모리 사용량을 줄이는 데 도움이 될 수 있습니다.

### `snapshot_timeout`

Grafana는 리소스를 삭제할 수 있는 요청을 처리하기 전에 리소스 이름을 확인할 때 `snapshot_timeout`을 협력적 기한으로 사용합니다. Grafana는 현재 이 설정을 `DELETE /api/admin/users/{id}`에 사용합니다. 백엔드 저장소가 컨텍스트 취소를 따라야 하므로, 이 값은 요청 지연 시간의 엄격한 상한이 아닙니다. `500ms`나 `2s`와 같은 기간을 사용하세요. 0 또는 음수 기간을 설정하면 Grafana는 경고를 로그에 남기고 기본값인 `500ms`를 사용합니다.

## [auditing.logs.file]

### path

로그 폴더의 경로입니다.

### max_files

유지할 최대 로그 파일 수입니다.

### max_file_size_mb

로그 파일당 최대 크기(메가바이트)입니다.

## [auditing.logs.loki]

### url

Loki에 로그를 쓰기 위한 URL을 설정합니다.

### tls

true이면 Loki에 보안 연결을 맺습니다. 기본값은 true입니다.

### tenant_id

Loki 통신을 위한 테넌트 ID를 설정합니다. 기본적으로 비활성화되어 있습니다. [멀티 테넌트 모드](https://grafana.com/docs/loki/latest/operations/multi-tenancy/)로 실행 중인 Loki와 상호 작용하려면 테넌트 ID가 필요합니다.

### retries

HTTP 또는 gRPC 클라이언트가 Loki에 대한 실패한 요청을 재시도하는 횟수입니다. 기본값은 `10`입니다.

### timeout

Loki에 대한 HTTP 요청 또는 gRPC 호출의 타임아웃 기간입니다. 기본값은 `3s`입니다.

### batch_wait_duration

HTTP 클라이언트에서만 사용할 수 있습니다. 기본적으로 비활성화되어 있습니다.
이벤트 배치와 함께 Loki에 요청을 보내기 전에 기다리는 시간입니다. 기간 형식을 사용합니다(예: 5s, 1m).
`batch_wait_duration`과 `batch_size_bytes` 중 먼저 도달하는 임계값에 따라 배치가 Loki로 전송됩니다.
대기 시간이 매우 길고 `batch_size_bytes`가 매우 크면 이벤트가 전송되는 데 오래 걸릴 수 있습니다.
일괄 처리를 활성화하려면 `batch_size_bytes` 설정 옵션도 설정해야 합니다.

### batch_size_bytes

HTTP 클라이언트에서만 사용할 수 있습니다. 기본적으로 비활성화되어 있습니다.
Loki로 보내기 전에 단일 배치에 누적할 이벤트의 양(바이트)입니다.
`batch_wait_duration`과 `batch_size_bytes` 중 먼저 도달하는 임계값에 따라 배치가 Loki로 전송됩니다.
항상 `batch_wait_duration`을 기다리게 하려면 `batch_size_bytes`를 매우 큰 수로 설정하세요.
일괄 처리를 활성화하려면 `batch_wait_duration` 설정 옵션도 설정해야 합니다.

## [auth.saml]

### enabled

true이면 기능이 활성화됩니다. 기본값은 false입니다.

### allow_sign_up

true이면 SAML 로그인을 통해 새 Grafana 사용자를 만들 수 있습니다. 기본값은 true입니다.

### certificate

Base64로 인코딩된 공개 X.509 인증서입니다. IdP에 대한 요청에 서명하는 데 사용됩니다.

### certificate_path

공개 X.509 인증서의 경로입니다. IdP에 대한 요청에 서명하는 데 사용됩니다.

### private_key

Base64로 인코딩된 개인 키입니다. IdP의 어설션을 복호화하는 데 사용됩니다.

### private_key_path

개인 키의 경로입니다. IdP의 어설션을 복호화하는 데 사용됩니다.

### idp_metadata

Base64로 인코딩된 IdP SAML 메타데이터 XML입니다. IdP의 바인딩 위치를 확인하고 가져오는 데 사용됩니다.

### idp_metadata_path

SAML 메타데이터 XML의 경로입니다. IdP의 바인딩 위치를 확인하고 가져오는 데 사용됩니다.

### idp_metadata_url

SAML IdP 메타데이터를 가져올 URL입니다. IdP의 바인딩 위치를 확인하고 가져오는 데 사용됩니다.

### max_issue_delay

IdP가 응답을 발급한 후 SP가 이를 처리할 수 있는 시간입니다. 기본값은 90초입니다.

### metadata_valid_duration

SP 메타데이터가 유효한 기간입니다. 기본값은 48시간입니다.

### assertion_attribute_name

사용자 이름으로 사용할 SAML 어설션 내 어트리뷰트의 표시 이름 또는 이름입니다. 또는 SAML 어설션 내 어트리뷰트 이름과 일치하는 변수가 있는 템플릿일 수 있습니다.

### assertion_attribute_login

사용자 로그인 핸들로 사용할 SAML 어설션 내 어트리뷰트의 표시 이름 또는 이름입니다. 기본값은 `login`입니다.

### assertion_attribute_email

사용자 이메일로 사용할 SAML 어설션 내 어트리뷰트의 표시 이름 또는 이름입니다. 기본값은 `email`입니다.

### assertion_attribute_groups

사용자 그룹으로 사용할 SAML 어설션 내 어트리뷰트의 표시 이름 또는 이름입니다.

### assertion_attribute_role

사용자 역할로 사용할 SAML 어설션 내 어트리뷰트의 표시 이름 또는 이름입니다.

### assertion_attribute_org

사용자 조직으로 사용할 SAML 어설션 내 어트리뷰트의 표시 이름 또는 이름입니다.

### assertion_attribute_external_uid

사용자 외부 UID로 사용할 SAML 어설션 내 어트리뷰트의 표시 이름 또는 이름입니다. 기본값은 `userUID`입니다.

### allowed_organizations

쉼표 또는 공백으로 구분된 조직 목록입니다. 로그인하려면 각 사용자가 하나 이상의 조직에 속해 있어야 합니다.

### org_mapping

쉼표 또는 공백으로 구분된 Organization:OrgId:Role 매핑 목록입니다. Organization은 "모든 사용자"를 뜻하는 `*`일 수 있습니다. Role은 선택 사항이며 `Admin`, `Editor`, `Viewer`, `None` 값을 가질 수 있습니다.

### role_values_none

None 역할에 매핑될 역할의 쉼표 또는 공백으로 구분된 목록입니다.

### role_values_viewer

Viewer 역할에 매핑될 역할의 쉼표 또는 공백으로 구분된 목록입니다.

### role_values_editor

Editor 역할에 매핑될 역할의 쉼표 또는 공백으로 구분된 목록입니다.

### role_values_admin

Admin 역할에 매핑될 역할의 쉼표 또는 공백으로 구분된 목록입니다.

### role_values_grafana_admin

Grafana Admin(Super Admin) 역할에 매핑될 역할의 쉼표 또는 공백으로 구분된 목록입니다.

## [keystore.vault]

### url

Vault 서버의 위치입니다.

### namespace

멀티 테넌시로 Vault를 사용하는 경우의 Vault 네임스페이스입니다.

### auth_method

Vault에 인증하는 방법입니다. 이 옵션을 설정하지 않으면 Vault는 비활성 상태입니다. 현재 가능한 값은 `token`입니다.

### token

auth_method가 `token`일 때 Vault에 연결하기 위한 비밀 토큰입니다.

### lease_renewal_interval

갱신해야 할 비밀이 있는지 확인하는 간격입니다.

### lease_renewal_expires_within

갱신되는 토큰의 만료까지 남은 시간입니다. lease_renewal_interval보다 큰 값이어야 합니다.

### lease_renewal_increment

갱신된 토큰의 새 기간입니다. Vault가 이 값을 무시하고 더 엄격한 제한을 적용하도록 설정되어 있을 수 있습니다.

## [security.egress]

보안 이그레스를 사용하면 Grafana 서버에서 나가는 트래픽을 제어할 수 있습니다.

### host_deny_list

요청이 차단되는 호스트 이름 또는 IP 주소의 공백으로 구분된 목록입니다.

### host_allow_list

요청이 허용되는 호스트 이름 또는 IP 주소의 공백으로 구분된 목록입니다. 다른 모든 요청은 차단됩니다.

### header_drop_list

나가는 데이터 소스 및 경보 요청에서 제거되는 헤더 목록입니다.

### cookie_drop_list

나가는 데이터 소스 및 경보 요청에서 제거되는 쿠키 목록입니다.

## [security.encryption]

### algorithm

데이터베이스에 저장된 비밀과 쿠키를 암호화하는 데 사용되는 암호화 알고리즘입니다. 가능한 값은 `aes-cfb`(기본값)와 `aes-gcm`입니다. AES-CFB는 *cipher feedback* 모드의 *Advanced Encryption Standard*를 뜻하고, AES-GCM은 *Galois/Counter Mode*의 *Advanced Encryption Standard*를 뜻합니다.

## [caching]

쿼리 캐싱을 활성화하면 Grafana가 데이터 소스 쿼리의 결과를 일시적으로 저장하고 비슷한 요청에 캐시된 응답을 제공할 수 있습니다.

### backend

캐시된 쿼리를 저장할 때 사용하는 캐싱 백엔드입니다. 옵션은 `memory`, `redis`, `memcached`입니다.

기본값은 `memory`입니다.

### enabled

'enabled'를 `true`로 설정하면 사용자가 데이터 소스의 쿼리 캐싱을 설정할 수 있습니다.

이 값은 기본적으로 `true`입니다.

!!! note

    이 설정은 캐싱 기능을 활성화하지만 데이터 소스의 쿼리 캐싱을 켜지는 않습니다. 데이터 소스의 쿼리 캐싱을 켜려면 데이터 소스 설정 페이지에서 설정을 업데이트하세요. 자세한 내용은 [쿼리 캐싱 문서](../../../administration/data-source-management/index.md#enable-and-configure-query-caching)를 참고하세요.

### ttl

*Time to live*(TTL)는 쿼리 결과가 삭제되거나 새로 고쳐지기 전에 캐싱 시스템에 저장되는 시간입니다. 이 설정은 데이터 소스 설정에서 TTL을 설정하지 않았을 때 쿼리 캐싱의 TTL을 정의합니다. 기본값은 `1m`(1분)입니다.

### max_ttl

쿼리 결과가 삭제되거나 새로 고쳐지기 전에 캐싱 시스템에 저장되는 최대 기간입니다. `ttl` 값이 `max_ttl`보다 크면 이 값이 `ttl` 설정 옵션 또는 데이터 소스 설정을 재정의합니다. 이 제약을 비활성화하려면 값을 `0s`로 설정합니다.

기본값은 `0s`(비활성화)입니다.

!!! note

    프로덕션 환경에서는 이 제약을 비활성화하지 않는 것이 좋습니다.

### max_value_mb

이 값은 단일 캐시 값의 크기를 제한합니다. 캐시 값(또는 쿼리 결과)이 이 크기를 초과하면 캐시되지 않습니다. 이 제한을 비활성화하려면 값을 `0`으로 설정합니다.

기본값은 `1`입니다.

### connection_timeout

이 설정은 캐싱 백엔드에 대한 연결을 기다리는 기간을 정의합니다.

기본값은 `5s`입니다.

### read_timeout

이 설정은 캐싱 백엔드가 캐시된 결과를 반환할 때까지 기다리는 기간을 정의합니다. 이 타임아웃을 비활성화하려면 값을 `0s`로 설정합니다.

기본값은 `0s`(비활성화)입니다.

!!! note

    프로덕션 환경에서는 이 타임아웃을 비활성화하지 않는 것이 좋습니다.

### write_timeout

이 설정은 캐싱 백엔드가 결과를 저장할 때까지 기다리는 시간(초)을 정의합니다. 이 타임아웃을 비활성화하려면 값을 `0s`로 설정합니다.

기본값은 `0s`(비활성화)입니다.

!!! note

    프로덕션 환경에서는 이 타임아웃을 비활성화하지 않는 것이 좋습니다.

## [caching.encryption]

### enabled

'enabled'가 `true`이면 캐시의 쿼리 값이 암호화됩니다.

기본값은 `false`입니다.

### encryption_key

캐시 암호화를 위한 키를 생성하는 데 사용되는 문자열입니다. 암호화된 캐시 데이터가 Grafana를 다시 시작한 후에도 유지되게 하려면 이 키를 지정해야 합니다. 암호화가 활성화된 상태에서 비어 있으면 시작할 때 키가 자동으로 생성되고, 다시 시작하면 캐시가 지워집니다.

기본값은 `""`입니다.

## [caching.memory]

### gc_interval

캐시 데이터를 인메모리로 저장할 때, 이 설정은 백그라운드 프로세스가 인메모리 캐시에서 오래된 데이터를 정리하는 빈도를 정의합니다. "가비지 컬렉션"을 더 자주 수행하면 메모리 사용량이 계속 증가하는 것을 막을 수 있지만 CPU 사용량이 늘어납니다.

기본값은 `1m`입니다.

### max_size_mb

인메모리 캐시의 최대 크기(메가바이트)입니다. 이 크기에 도달하면 새 캐시 항목이 거부됩니다. 캐시 제거 정책과 크기를 더 유연하게 제어하려면 Redis 또는 Memcached 백엔드를 사용하세요.

최대 크기를 비활성화하려면 값을 `0`으로 설정합니다.

기본값은 `25`입니다.

!!! note

    프로덕션 환경에서는 최대 크기를 비활성화하지 않는 것이 좋습니다.

## [caching.redis]

다음 설정을 사용하여 Redis를 쿼리 캐싱 백엔드로 설정합니다.

!!! note

    쿼리 캐싱에는 Redis Sentinel이 지원되지 않습니다. `url`로 독립 실행형 Redis 인스턴스를 사용하거나 `cluster`로 Redis Cluster를 사용하세요.

### url

Redis 서버의 전체 Redis URL입니다. 예: `redis://username:password@localhost:6379`. TLS를 활성화하려면 `rediss` 스킴을 사용합니다.

기본값은 `"redis://localhost:6379"`입니다.

### cluster

`host:port` 형식 또는 전체 Redis URL(`redis://username:password@localhost:6379`)을 사용하는, 쉼표로 구분된 Redis 클러스터 구성원 목록입니다. 예: `localhost:7000, localhost: 7001, localhost:7002`.
전체 Redis URL을 사용하면 스킴, 사용자 이름, 비밀번호를 한 번만 지정할 수 있습니다. 예: `redis://username:password@localhost:0000,localhost:1111,localhost:2222`. URL마다 다른 사용자 이름과 비밀번호를 지정할 수는 없습니다.

!!! note

    `cluster`를 지정하면 `url`의 값은 무시됩니다.

!!! note

    Grafana Enterprise v8.5 이상에서는 `rediss` 스킴을 사용하여 클러스터 모드에서 TLS를 활성화할 수 있습니다.

### prefix

모든 Redis 키 앞에 붙는 문자열입니다. Redis에서 공유 데이터베이스를 사용한다면 이 값을 설정해야 합니다. `prefix`가 비어 있으면 접두사를 사용하지 않습니다.

기본값은 `"grafana"`입니다.

## [caching.memcached]

### servers

공백으로 구분된 memcached 서버 목록입니다. 예: `memcached-server-1:11211 memcached-server-2:11212 memcached-server-3:11211`. 서버가 하나뿐이라면 `memcached-server:11211`과 같이 지정합니다.

기본값은 `"localhost:11211"`입니다.

### tls_enabled

memcached에 TLS 인증을 활성화합니다. 기본값은 `false`입니다.

### tls_cert_path

서버에 인증하는 데 사용되는 클라이언트 인증서의 경로입니다. 키 경로도 설정해야 합니다.

### tls_key_path

클라이언트 인증서의 키 경로입니다. 클라이언트 인증서도 설정해야 합니다.

### tls_ca_path

서버 인증서를 검증하는 데 사용할 CA 인증서의 경로입니다. 설정하지 않으면 호스트의 루트 CA 인증서를 사용합니다.

### tls_server_name

서버 인증서에서 기대하는 이름을 재정의합니다.

### connection_timeout

memcached 클라이언트가 memcached에 연결할 때의 타임아웃입니다. 기본값은 `0`이며, 이 경우 연결 스킴별 memcached 클라이언트 기본 타임아웃을 사용합니다.

## [recorded_queries]

### enabled

기록된 쿼리 기능의 활성화 여부입니다

### min_interval

쿼리 평가 사이에 강제할 최소 간격을 설정합니다. 기본값은 `10s`입니다. 쿼리 평가 간격이 이 값보다 작으면 조정됩니다. 값을 높이면 리소스 관리에 도움이 될 수 있습니다.

간격 문자열은 부호가 있을 수 있는 십진수의 나열 뒤에 단위 접미사(ms, s, m, h, d)가 붙은 것입니다(예: 30s 또는 1m).

### max_queries

존재할 수 있는 기록된 쿼리의 최대 개수입니다.

### default_remote_write_datasource_uid

쿼리 데이터가 기록될 데이터 소스의 UID입니다.

모든 `default_remote_write_*` 프로퍼티가 설정되어 있으면 이 정보는 시작할 때 채워집니다. 원격 쓰기 대상이 이미 설정되어 있으면 아무 일도 일어나지 않습니다.

### default_remote_write_path

메트릭이 기록될 api 경로입니다

모든 `default_remote_write_*` 프로퍼티가 설정되어 있으면 이 정보는 시작할 때 채워집니다. 원격 쓰기 대상이 이미 설정되어 있으면 아무 일도 일어나지 않습니다.

### default_remote_write_datasource_org_id

쿼리 데이터가 기록될 데이터 소스의 조직 ID입니다.

모든 `default_remote_write_*` 프로퍼티가 설정되어 있으면 이 정보는 시작할 때 채워집니다. 원격 쓰기 대상이 이미 설정되어 있으면 아무 일도 일어나지 않습니다.
