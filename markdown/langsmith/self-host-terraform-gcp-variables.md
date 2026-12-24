<!-- 원문: https://docs.langchain.com/langsmith/self-host-terraform-gcp-variables | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# GCP Terraform 변수 레퍼런스

GCP GKE의 셀프 호스팅 LangSmith를 위한 Terraform 변수 전체 레퍼런스입니다.

[GCP Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/gcp)이 제공하는 모든 입력 변수의 전체 레퍼런스입니다. `terraform.tfvars`를 처음 작성하거나 기존 배포를 조정할 때 사용하세요.

변수는 두 가지 범주로 나뉩니다.

- **민감하지 않은 값**(리전, 크기, 기능 플래그): `infra/terraform.tfvars`에서 설정합니다.
- **민감한 값**(라이선스 키, 비밀번호, 암호화 키): `infra/scripts/setup-env.sh`를 통해 소싱합니다. 이 스크립트가 값을 Google Secret Manager에 기록하고 Terraform과 Helm 단계를 위해 내보냅니다.

기본값은 Helm 차트 0.17을 배포하는 `main` 브랜치와 `v0.17.x` 태그를 기준으로 합니다. 차트 0.16을 배포하는 `v0.16.x` 태그에서 다른 행에는 그 사실을 표시합니다.

전체 설치 과정은 [배포 안내](self-host-terraform-gcp-deploy.md)를 참고하세요. 모듈이 어떻게 맞물리는지는 [아키텍처 레퍼런스](self-host-terraform-gcp-architecture.md)를 참고하세요.

## 핵심

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `project_id` | — | 예 | 리소스를 만들 GCP 프로젝트 ID. |
| `region` | `us-west2` | 아니요 | 리전 리소스의 GCP 리전. |
| `zone` | `us-west2-a` | 아니요 | 영역 리소스의 GCP 영역. |
| `environment` | `prod` | 아니요 | 레이블과 리소스 이름에 적용되는 환경 이름: `dev`, `staging`, `prod`, `test`, `uat`. `setup-env.sh`는 `terraform.tfvars`의 값을 내보내며 없으면 `dev`를 사용합니다. 명시적으로 설정하세요. 값이 없으면 `setup-env.sh`가 여전히 빈 값으로 시크릿 이름을 만듭니다(`langsmith-<name_prefix>--<key>`). |
| `name_prefix` | `ls` | 아니요 | 모든 리소스 이름의 접두사. 1~11자이며 소문자로 시작하고 소문자, 숫자, 하이픈만 사용합니다. |
| `unique_suffix` | `true` | 아니요 | 리소스 이름에 임의의 접미사를 덧붙입니다. 멀티테넌트 프로젝트에 권장합니다. |
| `owner` | `platform-team` | 아니요 | 모든 리소스에 적용되는 소유자 레이블. `setup-env.sh`를 소싱하면 `LANGSMITH_OWNER` 환경 변수로 재정의되며, 설정되지 않은 경우 비어 있습니다. |
| `cost_center` | `""` | 아니요 | 청구 귀속용 비용 센터 레이블. `setup-env.sh`를 소싱하면 `LANGSMITH_COST_CENTER`로 재정의됩니다. |
| `labels` | `{}` | 아니요 | 모든 리소스에 적용되는 추가 레이블. |

## 네트워킹

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `subnet_cidr` | `10.0.0.0/20` | 아니요 | GKE 서브넷의 CIDR. 기존 범위와 겹치지 않아야 합니다. |
| `pods_cidr` | `10.4.0.0/14` | 아니요 | GKE 파드의 CIDR. 서브넷이나 서비스 범위와 겹치지 않아야 합니다. |
| `services_cidr` | `10.8.0.0/20` | 아니요 | GKE 서비스의 CIDR. 서브넷이나 파드 범위와 겹치지 않아야 합니다. |
| `gke_master_authorized_cidrs` | `[]` | 아니요 | GKE 컨트롤 플레인 엔드포인트에 접근할 수 있는 외부 CIDR. 비어 있으면 컨트롤 플레인이 공개적으로 접근 가능한 상태로 남아 Terraform 관리 Helm과 `kubectl` 단계가 모든 적용 호스트에서 동작합니다. 프로덕션에서는 운영자와 CI 이그레스 CIDR로 채우세요. |

## GKE

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `gke_use_autopilot` | `false` | 아니요 | GKE Autopilot 모드를 사용합니다. Autopilot은 항상 Dataplane V2를 사용합니다. |
| `gke_node_count` | `2` | 아니요 | 영역당 초기 노드 수(Standard 모드만 해당). |
| `gke_min_nodes` | `2` | 아니요 | 자동 확장을 위한 영역당 최소 노드 수. |
| `gke_max_nodes` | `10` | 아니요 | 자동 확장을 위한 영역당 최대 노드 수. |
| `gke_machine_type` | `e2-standard-4` | 아니요 | GKE 노드 머신 유형(예: `e2-standard-4`, `n2-standard-8`). |
| `gke_disk_size` | `100` | 아니요 | 노드 디스크 크기(GB). |
| `gke_release_channel` | `REGULAR` | 아니요 | GKE 릴리스 채널: `RAPID`, `REGULAR`, `STABLE`. |
| `gke_deletion_protection` | `true` | 아니요 | GKE 클러스터의 삭제 보호를 활성화합니다. |
| `gke_node_service_account_email` | `null` | 아니요 | Standard 모드 GKE 노드의 서비스 계정. `null`은 GKE 기본값을 유지합니다. 프로덕션 배포에서는 최소 권한의 노드 서비스 계정을 전달해야 합니다. 파드는 별도로 Workload Identity를 사용합니다. |
| `gke_network_policy_provider` | `DATA_PLANE_V2` | 아니요 | 네트워크 정책 제공자: `CALICO`(레거시) 또는 `DATA_PLANE_V2`(Cilium 기반, 권장). |

## PostgreSQL(Cloud SQL)

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `postgres_source` | `external` | 아니요 | `external`(비공개 IP를 사용하는 Cloud SQL) 또는 `in-cluster`(Helm으로 배포). |
| `postgres_version` | `POSTGRES_15` | 아니요 | Cloud SQL PostgreSQL 버전. |
| `postgres_tier` | `db-custom-2-8192` | 아니요 | Cloud SQL 머신 티어(예: `db-f1-micro`, `db-custom-2-8192`). |
| `postgres_disk_size` | `50` | 아니요 | Cloud SQL 디스크 크기(GB). |
| `postgres_high_availability` | `true` | 아니요 | Cloud SQL HA(리전 대기 인스턴스)를 활성화합니다. |
| `postgres_deletion_protection` | `true` | 아니요 | Terraform과 Cloud SQL API에서 Cloud SQL 인스턴스가 삭제되는 것을 방지합니다. destroy를 실행하기 전에 `false`로 설정하고 변경을 적용하세요. |
| `postgres_database_flags` | 설명 참고 | 아니요 | Cloud SQL 인스턴스에 설정되는 데이터베이스 플래그. 기본값은 `max_connections = 500`과 체크포인트 및 연결 로깅 플래그입니다. |
| `postgres_ssl_mode` | `ENCRYPTED_ONLY` | 아니요 | Cloud SQL SSL 적용. `ENCRYPTED_ONLY`는 모든 연결에 TLS를 요구합니다. `ALLOW_UNENCRYPTED_AND_ENCRYPTED`는 평문을 허용합니다. `TRUSTED_CLIENT_CERTIFICATE_REQUIRED`는 클라이언트 인증서도 요구합니다. |
| `postgres_password` | `""` | external일 때 | Cloud SQL 비밀번호. `TF_VAR_postgres_password`로 설정하거나 `setup-env.sh`가 Secret Manager에 저장합니다. |

## Redis(Memorystore)

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `redis_source` | `external` | 아니요 | `external`(비공개 IP를 사용하는 Memorystore) 또는 `in-cluster`(Helm으로 배포). |
| `redis_version` | `REDIS_7_0` | 아니요 | Memorystore Redis 버전. |
| `redis_memory_size` | `5` | 아니요 | Memorystore Redis 메모리 크기(GB). |
| `redis_high_availability` | `true` | 아니요 | Memorystore HA(Standard HA 티어)를 활성화합니다. |
| `redis_prevent_destroy` | `false` | 아니요 | 실수로 Terraform이 Redis 인스턴스를 삭제하는 것을 방지합니다. |

## ClickHouse

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `clickhouse_source` | `in-cluster` | 아니요 | `in-cluster`(개발/POC 전용), `langsmith-managed`(프로덕션 권장), `external`(셀프 호스팅). |
| `clickhouse_host` | `""` | managed 또는 external일 때 | ClickHouse 호스트. |
| `clickhouse_port` | `9440` | 아니요 | ClickHouse 네이티브 프로토콜 포트(TLS는 `9440`, 비TLS는 `9000`). |
| `clickhouse_http_port` | `8443` | 아니요 | ClickHouse HTTP 포트(TLS는 `8443`, 비TLS는 `8123`). |
| `clickhouse_user` | `default` | 아니요 | ClickHouse 사용자 이름. |
| `clickhouse_password` | `""` | managed 또는 external일 때 | ClickHouse 비밀번호. |
| `clickhouse_database` | `default` | 아니요 | ClickHouse 데이터베이스 이름. |
| `clickhouse_tls` | `true` | 아니요 | ClickHouse 연결에 TLS를 활성화합니다. |
| `clickhouse_ca_cert` | `""` | 아니요 | TLS 검증용 ClickHouse CA 인증서(PEM). 비어 있으면 시스템 CA를 사용합니다. |

## GCS 스토리지

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `storage_ttl_short_days` | `14` | 아니요 | `ttl_s/` 접두사의 GCS TTL(일). |
| `storage_ttl_long_days` | `400` | 아니요 | `ttl_l/` 접두사의 GCS TTL(일). |
| `storage_force_destroy` | `false` | 아니요 | 객체가 있어도 버킷 삭제를 허용합니다. 주의해서 사용하세요. |

## LangSmith 애플리케이션

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `langsmith_namespace` | `langsmith` | 아니요 | LangSmith용 Kubernetes 네임스페이스. |
| `langsmith_domain` | `langsmith.example.com` | 아니요 | LangSmith의 정규화된 도메인 이름. |
| `langsmith_license_key` | `""` | 아니요 | 라이선스 키. `TF_VAR_langsmith_license_key`를 사용하세요. |
| `langsmith_helm_chart_version` | `""` | 아니요 | 배포 스크립트용 Helm 차트 버전. 비어 있으면 최신 `0.17.x` 패치(`~0.17.0`)를 설치합니다. 내보낸 `CHART_VERSION`이 우선합니다. 배포 스크립트는 0.17 계열이 아닌 버전을 거부합니다. 차트 0.16에서는 기본값이 `~0.16.0`이고 계열은 0.16입니다. |
| `langsmith_release_name` | `langsmith` | 아니요 | Helm 릴리스 이름. 차트가 만드는 서비스 계정 이름이 여기에서 파생되므로 배포 단계가 설치하는 릴리스와 일치해야 합니다. |

## 인그레스와 TLS

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `install_ingress` | `true` | 아니요 | Terraform을 통해 Envoy Gateway를 설치합니다. Gateway 리스너는 `tls_certificate_source`를 따릅니다. `none`은 HTTP 리스너를, `letsencrypt`는 HTTP와 HTTPS 리스너를, `existing`은 HTTPS 리스너만 만듭니다. |
| `ingress_type` | `envoy` | 아니요 | 인그레스 유형: `envoy`(구현됨) 또는 `istio` / `other`(예약됨). |
| `tls_certificate_source` | `none` | 아니요 | `none`, `letsencrypt`(cert-manager로 자동), `existing`(직접 인증서 제공). |
| `install_cert_manager` | `false` | 아니요 | cert-manager를 설치합니다. `tls_certificate_source = "letsencrypt"`일 때도 Terraform이 설치합니다. |
| `letsencrypt_email` | `""` | `letsencrypt`일 때 | Let's Encrypt 알림용 이메일. |
| `tls_certificate_crt` | `""` | `existing`일 때 | TLS 인증서(PEM). `file()`로 로드하세요. |
| `tls_certificate_key` | `""` | `existing`일 때 | TLS 개인 키(PEM). `file()`로 로드하세요. |
| `tls_secret_name` | `langsmith-tls` | 아니요 | Kubernetes의 TLS 시크릿 이름. |

## KEDA

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `enable_langsmith_deployment` | `true` | 아니요 | LangSmith 워커의 큐 기반 자동 확장을 위해 KEDA를 설치합니다. 이것은 KEDA 설치 토글이며 Agent Server 호스팅 기능이 아닙니다(`enable_deployments` 참고). |

## 선택적 GCP 모듈

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `enable_gcp_iam_module` | `true` | 아니요 | Workload Identity와 버킷 IAM 바인딩을 위해 `modules/iam`을 연결합니다. |
| `enable_secret_manager_module` | `false` | 아니요 | 생성된 부트스트랩 자격 증명을 Secret Manager에 저장하기 위해 `modules/secrets`를 연결합니다. |
| `grant_project_secret_accessor` | `false` | 아니요 | LangSmith 서비스 계정에 전체 프로젝트에 대한 `roles/secretmanager.secretAccessor`를 부여합니다. 이를 필요로 하는 모듈 구성 요소는 없습니다. 추가한 워크로드가 해당 서비스 계정으로 Secret Manager를 읽는 경우에만 `true`로 설정하세요. 차트 0.16에서는 권한이 항상 부여되며 이 변수가 존재하지 않습니다. |
| `enable_dns_module` | `false` | 아니요 | Cloud DNS와 관리형 인증서를 위해 `modules/dns`를 연결합니다. |
| `dns_create_zone` | `true` | 아니요 | DNS 모듈이 활성화된 경우 새 Cloud DNS 관리형 영역을 만듭니다. |
| `dns_existing_zone_name` | `""` | `!dns_create_zone`일 때 | 사용할 기존 Cloud DNS 영역. |
| `dns_create_certificate` | `true` | 아니요 | DNS 모듈이 활성화된 경우 Google 관리형 SSL 인증서를 만듭니다. |

## 크기 조정과 기능 플래그

Helm 배포 스크립트는 `terraform.tfvars`에서 이 플래그를 읽어 해당하는 차트 구성 요소를 활성화합니다. Terraform은 Postgres와 Redis가 외부인 경우 기능별 데이터베이스를 프로비저닝하기 위해 `enable_fleet`, `enable_standalone_polly`, `enable_standalone_insights`를 읽습니다. `sizing_profile`은 배포 스크립트가 Helm 크기 조정 오버레이를 선택하기 위해 읽습니다.

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `sizing_profile` | `default` | 아니요 | Helm 크기 조정: `production`(사용자 약 20명, 초당 트레이스 약 100개), `production-large`(사용자 약 50명, 초당 트레이스 약 1000개), `dev`(단일 레플리카), `minimum`(비용 절감용 최소 사양, 프로덕션용 아님), `default`(차트 기본값). `enable_smithdb = true`이면 `smithdb_sizing` 기본값도 설정하며, `sandbox_host_machine_type` 기본값도 설정합니다. |
| `enable_deployments` | `false` | 아니요 | Agent Server 호스팅(listener, operator, host-backend)을 활성화합니다. Deployments 라이선스 권한이 필요합니다. |
| `enable_agent_builder` | `false` | 아니요 | Agent Builder를 활성화합니다. `enable_deployments = true`와 Agent Builder 권한이 필요합니다. |
| `enable_insights` | `false` | 아니요 | Insights(ClickHouse 기반 분석)를 활성화합니다. Insights 권한이 필요합니다. |
| `enable_polly` | `false` | 아니요 | [Engine chat](https://docs.langchain.com/langsmith/ask-engine)(이전 명칭 LangSmith Chat 및 Polly)을 활성화합니다. `enable_deployments = true`와 Engine과의 채팅이 포함된 라이선스가 필요합니다. |
| `enable_fleet` | `false` | 아니요 | Fleet 독립형 배포를 활성화합니다. `enable_deployments`가 필요하지 않습니다. `enable_agent_builder`와 함께 사용할 수 없습니다. `enable_agent_builder`에서 마이그레이션할 때 `langsmith_agent_builder_encryption_key`를 재사용합니다. |
| `enable_standalone_polly` | `false` | 아니요 | Engine chat을 독립형 서비스로 배포합니다. `enable_deployments`가 필요하지 않습니다. `langsmith_polly_encryption_key`를 재사용합니다. |
| `enable_standalone_insights` | `false` | 아니요 | Insights 독립형 배포를 활성화합니다. `enable_deployments`가 필요하지 않습니다. `langsmith_insights_encryption_key`를 재사용합니다. |
| `enable_sso_oidc` | `false` | 아니요 | 표준 OIDC 제공자를 통한 SSO 로그인을 활성화하고 기본 인증을 끕니다. `init-values.sh`는 `TF_VAR_langsmith_oauth_client_id`, `TF_VAR_langsmith_oauth_client_secret`, `TF_VAR_langsmith_oauth_issuer_url` 변수에서 클라이언트 ID, 클라이언트 시크릿, 발급자 URL을 읽으며, `setup-env.sh`가 Secret Manager에서 이를 로드합니다. 기본 인증으로 초기 설치를 마치고 조직 관리자 접근을 확인한 후에만 활성화하세요. 그렇지 않으면 UI에 접근할 수 없게 됩니다. 차트 0.16에서는 사용할 수 없습니다. |
| `enable_usage_telemetry` | `false` | 아니요 | 확장 사용량 텔레메트리 보고(`PHONE_HOME_USAGE_REPORTING_ENABLED`)를 활성화합니다. |

## SmithDB

SmithDB에는 GKE Standard가 필요합니다. Terraform은 Autopilot에서 `enable_smithdb`를 거부하고, `smithdb_ingestion_enabled = true`가 아니면 마이그레이션 및 쿼리 게이트를 거부합니다.

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `enable_smithdb` | `false` | 아니요 | SmithDB 의존성인 Cloud SQL 메타스토어, GCS 객체 저장소, Workload Identity 서비스 계정, 캐시 및 컴퓨팅 노드 풀을 프로비저닝합니다. |
| `smithdb_sizing` | `null` | 아니요 | `minimal`, `small`, `medium`, `large`. `null`은 `sizing_profile`을 따릅니다. `minimum`은 `minimal`, `dev`와 `default`는 `small`, `production`은 `medium`, `production-large`는 `large`가 됩니다. `minimal`은 SmithDB 노드 풀을 만들지 않고 일반 노드 풀에서 실행됩니다. 차트 0.16에서는 사용할 수 없습니다. |
| `smithdb_cache_storage` | `null` | 아니요 | `local-ssd`(Local SSD 캐시 노드) 또는 `network-disk`(C3 또는 C3D 캐시 풀에서 파드마다 Hyperdisk Balanced 볼륨, `minimal`에서는 `standard-rwo`). `null`이면 `minimal`은 `network-disk`, 그 외에는 `local-ssd`입니다. 변경하면 캐시 노드 풀이 교체됩니다. 차트 0.16에서는 사용할 수 없습니다. |
| `smithdb_ingestion_enabled` | `false` | 아니요 | 새 쓰기를 ClickHouse뿐 아니라 SmithDB로도 라우팅합니다. SmithDB 서비스가 준비 상태 검사를 통과한 후에만 활성화하세요. |
| `smithdb_migration_enabled` | `false` | 아니요 | ClickHouse의 과거 데이터를 백필합니다. `smithdb_ingestion_enabled`가 필요합니다. 마이그레이션 작업 상태를 위해 차트 내 Postgres도 실행합니다. 차트 0.16에서는 Helm 차트 버전 0.16.6 이상이 필요합니다. |
| `smithdb_migration_start_time` | `""` | 아니요 | RFC 3339 형식의 백필 시작 시간. 예: `2026-01-01T00:00:00Z`. 비어 있으면 차트 기본 기간을 유지합니다. 차트 0.16에서는 사용할 수 없습니다. |
| `smithdb_query_enabled` | `false` | 아니요 | SmithDB에서 UI와 API 읽기를 제공합니다. `smithdb_ingestion_enabled`가 필요합니다. |
| `smithdb_metastore_source` | `create` | 아니요 | `create`(전용 Cloud SQL 인스턴스) 또는 `external`(직접 준비한 인스턴스, 예: Auth Proxy 뒤의 AlloyDB). LangSmith 운영 인스턴스와 분리된 전용 PostgreSQL 인스턴스의 빈 데이터베이스여야 합니다. |
| `smithdb_metastore_database_version` | `POSTGRES_18` | 아니요 | 메타스토어의 Cloud SQL 버전. SmithDB에는 PostgreSQL 18 이상이 필요합니다. |
| `smithdb_metastore_tier` | `null` | 아니요 | 생성된 메타스토어의 Cloud SQL 머신 티어. `null`은 `smithdb_sizing`을 따릅니다. `minimal`은 `db-custom-2-8192`, `small`은 `db-custom-4-16384`, `medium`은 `db-custom-6-32768`, `large`는 `db-custom-10-65536`입니다. 차트 0.16에서는 기본값이 `db-custom-2-8192`입니다. |
| `smithdb_metastore_disk_size` | `50` | 아니요 | 메타스토어 디스크 크기(GB). 자동 크기 조정이 켜져 있으므로 이 값은 하한입니다. |
| `smithdb_metastore_high_availability` | `false` | 아니요 | 메타스토어를 리전(HA) Cloud SQL 인스턴스로 실행합니다. |
| `smithdb_metastore_deletion_protection` | `true` | 아니요 | Terraform과 Cloud SQL API에서 메타스토어가 삭제되는 것을 방지합니다. destroy를 실행하기 전에 `false`로 설정하고 변경을 적용하세요. |
| `smithdb_metastore_ssl_mode` | `ENCRYPTED_ONLY` | 아니요 | 메타스토어의 Cloud SQL SSL 적용. |
| `smithdb_metastore_use_ssl` | `null` | 아니요 | TLS로 메타스토어에 직접 연결합니다. `null`은 `smithdb_metastore_use_auth_proxy`의 반대 값이 됩니다. Auth Proxy를 사용할 때는 `false`여야 합니다. 차트 0.16에서는 기본값이 `true`입니다. |
| `smithdb_metastore_use_auth_proxy` | `null` | 아니요 | 모든 SmithDB 파드에서 Cloud SQL Auth Proxy 사이드카를 실행합니다. `null`은 `smithdb_metastore_source = "create"`이면 `true`, `external`이면 `false`가 됩니다. `smithdb_metastore_source = "create"`와 `smithdb_metastore_use_ssl = false`가 필요합니다. 차트 0.16에서는 기본값이 `false`입니다. |
| `smithdb_auth_proxy_image` | `gcr.io/cloud-sql-connectors/cloud-sql-proxy:2.25.0` | 아니요 | 사이드카용 Cloud SQL Auth Proxy 이미지. 정확한 태그를 고정하세요. |
| `smithdb_metastore_master_username` | `smithdb` | 아니요 | 메타스토어의 마스터 사용자 이름. |
| `smithdb_metastore_master_password` | `null` | 아니요 | 메타스토어의 마스터 비밀번호. `null`이면 자동 생성합니다. `TF_VAR_smithdb_metastore_master_password`로 설정하세요. |
| `smithdb_external_metastore_host` | `null` | `external`일 때 | 메타스토어로 사용할 기존 Postgres 인스턴스의 호스트. Auth Proxy 사이드카를 AlloyDB 앞에 둘 때는 `127.0.0.1`을 사용하세요. |
| `smithdb_external_metastore_port` | `5432` | 아니요 | 기존 메타스토어의 포트. |
| `smithdb_external_metastore_database` | `smithdb` | 아니요 | 기존 메타스토어의 데이터베이스 이름. |
| `smithdb_external_metastore_username` | `null` | `external`일 때 | 기존 메타스토어의 사용자 이름. |
| `smithdb_external_metastore_password` | `null` | 아니요 | 기존 메타스토어의 비밀번호. AlloyDB IAM 데이터베이스 인증을 사용할 때는 비워 둡니다. `TF_VAR_smithdb_external_metastore_password`로 설정하세요. |
| `smithdb_bucket_name` | `""` | 아니요 | 객체 저장소 버킷 이름. 비어 있으면 자동 생성합니다. 단일 리전 버킷을 사용하세요. |
| `smithdb_bucket_kms_key` | `""` | 아니요 | 버킷의 CMEK용 Cloud KMS 키. 비어 있으면 Google 관리형 암호화를 사용합니다. |
| `smithdb_bucket_versioning_enabled` | `false` | 아니요 | 버킷에서 객체 버전 관리를 활성화합니다. |
| `smithdb_bucket_force_destroy` | `false` | 아니요 | destroy할 때 Terraform이 비어 있지 않은 버킷을 삭제하도록 허용합니다. 테스트 스택에서만 `true`로 설정하세요. |
| `smithdb_service_account_email` | `null` | 아니요 | SmithDB 파드용 기존 서비스 계정. `null`이면 최소 권한의 전용 계정을 만듭니다. |
| `smithdb_node_locations` | `[]` | 아니요 | SmithDB 노드 풀의 영역. 비어 있으면 리전의 모든 영역을 사용합니다. 머신 유형과 Local SSD 가용성을 확인한 후 고정하세요. |
| `smithdb_instance_store_machine_type` | `null` | 아니요 | 캐시 풀의 머신 유형. `null`은 크기와 캐시 모드를 따릅니다. `small`, `medium`, `large` 순으로 `local-ssd`에서는 `n2-standard-16`, `n2-standard-32`, `n2-standard-64`이고 `network-disk`에서는 `c3-standard-22`, `c3-standard-44`, `c3-standard-88`입니다. `network-disk`에는 C3 또는 C3D 유형이 필요합니다. 차트 0.16에서는 기본값이 `n2-standard-16`입니다. |
| `smithdb_instance_store_local_ssd_count` | `null` | 아니요 | 캐시 노드당 Local SSD 수. 각 디스크의 용량은 375 GB입니다. `null`이면 `local-ssd`에서 `small`, `medium`, `large`에 대해 `2`, `4`, `8`이고 `network-disk`에서는 `0`입니다. Compute Engine은 머신 유형마다 특정 개수만 허용합니다. 디스크가 번들로 포함된 `-lssd` 머신 유형에서는 `0`으로 설정하세요. 차트 0.16에서는 기본값이 `2`입니다. |
| `smithdb_instance_store_disk_size` | `null` | 아니요 | 캐시 풀 노드의 부트 디스크 크기(GB). `null`이면 `local-ssd`는 `100`, `network-disk`는 `300`입니다. 백필과 함께 `network-disk`를 사용하려면 최소 `300`이 필요합니다. 차트 0.16에서는 기본값이 `100`입니다. |
| `smithdb_instance_store_min_nodes` | `0` | 아니요 | 영역당 최소 캐시 풀 노드 수. `0`이면 풀을 0까지 축소할 수 있습니다. |
| `smithdb_instance_store_max_nodes` | `3` | 아니요 | 영역당 최대 캐시 풀 노드 수. |
| `smithdb_compute_machine_type` | `null` | 아니요 | 컴퓨팅 풀(컴팩션, 클러스터 관리자, 백필 작업 데이터베이스)의 머신 유형. `null`이면 `small`과 `medium`은 `n2-standard-8`, `large`는 `n2-standard-16`입니다. 차트 0.16에서는 기본값이 `n2-standard-8`입니다. |
| `smithdb_compute_disk_size` | `100` | 아니요 | 컴퓨팅 풀 노드의 부트 디스크 크기(GB). |
| `smithdb_compute_min_nodes` | `0` | 아니요 | 영역당 최소 컴퓨팅 풀 노드 수. |
| `smithdb_compute_max_nodes` | `3` | 아니요 | 영역당 최대 컴퓨팅 풀 노드 수. |

## 샌드박스

Sandboxes에는 GKE Standard와 `enable_gcp_iam_module = true`가 필요합니다.

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `enable_sandboxes` | `false` | 아니요 | LangSmith Sandboxes용 인프라를 프로비저닝합니다. Standard GKE, 외부 Redis, Workload Identity, 사용 가능한 Linux KVM(`/dev/kvm`)이 있는 sandbox-host 노드가 필요합니다. |
| `sandbox_host_image_tag` | `""` | 아니요 | 사용 중단되어 무시됩니다. `terraform.tfvars`에서 제거하세요. 배포 스크립트가 차트의 앱 버전으로 sandbox-host 이미지 태그를 설정합니다. 차트 0.16에서는 샌드박스를 활성화할 때 필수이며, 없으면 `init-values.sh`가 종료됩니다. |
| `sandbox_service_url_base_url` | `""` | 아니요 | 샌드박스 내부에서 실행되는 HTTP 서비스의 서비스 URL용 기본 URL. 설정하면 호스트에 대한 와일드카드 DNS와 TLS가 필요합니다. |
| `platform_backend_component_label` | `langsmith-platform-backend` | 아니요 | platform-backend 파드의 구성 요소 레이블. 샌드박스 호스트가 연결할 수 있도록 기본 거부 네트워크 정책에서 제외됩니다. Helm 릴리스 이름이 `langsmith`가 아니면 `<release-name>-platform-backend`로 설정하세요. |
| `sandbox_host_machine_type` | `null` | 아니요 | sandbox-host 노드의 머신 유형. 중첩 가상화를 지원해야 합니다. `null`은 `sizing_profile`을 따릅니다. `production`과 `production-large`는 `n2-standard-32`, 그 외에는 `n2-standard-8`입니다. 풀이 pd-ssd 부트 디스크를 사용하므로 C4 유형은 지원되지 않습니다. 차트 0.16에서는 기본값이 `n2-standard-8`입니다. |
| `sandbox_host_node_count` | `1` | 아니요 | 영역당 초기 sandbox-host 노드 수. |
| `sandbox_host_min_node_count` | `0` | 아니요 | 영역당 최소 sandbox-host 노드 수. `0`이면 오토스케일러가 sandbox-host에 필요한 노드만 유지할 수 있습니다. 차트 0.16에서는 기본값이 `1`입니다. |
| `sandbox_host_max_node_count` | `5` | 아니요 | 영역당 최대 sandbox-host 노드 수. |
| `sandbox_host_disk_size_gb` | `200` | 아니요 | sandbox-host 노드의 부트 디스크 크기(GB). |
| `sandbox_host_ephemeral_local_ssd_count` | `0` | 아니요 | sandbox-host 노드에서 kubelet과 컨테이너 런타임 임시 스토리지를 지원하는 Local SSD 수. JuiceFS 캐시는 부트 디스크에 남으므로 이 디스크는 샌드박스 파일 I/O를 빠르게 하지 않습니다. 머신 유형에 따라 `0`, `1`, `2`, `4`, `8`, `16`, `24`를 허용합니다. 차트 0.16에서는 음이 아닌 모든 정수를 허용합니다. |
| `sandbox_default_container_requests` | `{ cpu = "100m", memory = "128Mi" }` | 아니요 | 요청을 생략한 샌드박스 컨테이너에 주입되는 기본 요청. |
| `sandbox_juicefs_name` | `sandbox-juicefs` | 아니요 | 샌드박스 스냅샷과 파일 시스템 상태용 JuiceFS 볼륨 이름. |
| `sandbox_juicefs_redis_memory_size` | `5` | 아니요 | 전용 JuiceFS 메타데이터 Memorystore 인스턴스의 메모리(GB). |
| `sandbox_juicefs_redis_high_availability` | `true` | 아니요 | JuiceFS 메타데이터 Redis에 Standard HA 티어를 사용합니다. |
| `sandbox_juicefs_redis_prevent_destroy` | `false` | 아니요 | Terraform이 JuiceFS 메타데이터 Redis를 삭제하는 것을 방지합니다. |
| `sandbox_juicefs_redis_rdb_snapshot_period` | `null` | 아니요 | JuiceFS 메타데이터 Redis의 RDB 스냅샷 주기. 예: `ONE_HOUR`. `null`은 RDB 영속성을 비활성화합니다. |
| `sandbox_juicefs_csi_config_secret_name` | `juicefs-csi-config` | 아니요 | 샌드박스 JuiceFS 구성을 보관하는 Kubernetes Secret으로, 차트에 `sandboxes.juicefs.existingSecretName`으로 전달됩니다. 차트 0.16에서는 `sandboxes.juicefs.csi.existingSecretName`으로 전달됩니다. |
| `sandbox_juicefs_csi_config_secret_revision` | `1` | 아니요 | JuiceFS 구성 Secret을 다시 쓰려면 값을 늘리세요. 차트는 다시 쓴 후 sandbox-host를 재시작하지 않으므로 적용 후 재시작하세요. |

## 민감한 값(`setup-env.sh`로 설정)

`infra/scripts/setup-env.sh`를 소싱하면 이 값을 Google Secret Manager에 `langsmith-<name_prefix>-<environment>-<key>`로 기록하고 현재 셸에서 `TF_VAR_*` 변수로 내보냅니다. `terraform.tfvars`에 직접 설정하지 마세요. `make deploy`는 `setup-env.sh`가 설정하지 않는 `LANGSMITH_ADMIN_EMAIL` 환경 변수에서 최초 관리자 이메일도 읽습니다.

| 변수 | 설명 |
|---|---|
| `postgres_password` | Cloud SQL 비밀번호. 입력을 요청합니다. |
| `langsmith_license_key` | LangSmith 엔터프라이즈 라이선스 키. 입력을 요청합니다. |
| `langsmith_admin_password` | 최초 조직 관리자 비밀번호. 입력을 요청합니다. 소문자, 대문자, 기호를 포함해 12자 이상. |
| `langsmith_api_key_salt` | API 키 해싱용 솔트. 첫 배포 후 그대로 유지해야 합니다. |
| `langsmith_jwt_secret` | 기본 인증 세션용 JWT 시크릿. 그대로 유지해야 합니다. |
| `langsmith_deployments_encryption_key` | Agent Server 호스팅용 Fernet 키. 절대 변경하면 안 됩니다. |
| `langsmith_agent_builder_encryption_key` | Agent Builder용 Fernet 키. 절대 변경하면 안 됩니다. |
| `langsmith_insights_encryption_key` | Insights용 Fernet 키. 절대 변경하면 안 됩니다. |
| `langsmith_polly_encryption_key` | Engine chat(이전 명칭 LangSmith Chat 및 Polly)용 Fernet 키. 절대 변경하면 안 됩니다. |
| `sandbox_callback_signing_jwk` | 샌드박스 콜백 서명 키. `enable_sandboxes = true`일 때만 생성됩니다. 그대로 유지하세요. |
