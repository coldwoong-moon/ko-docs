<!-- 원문: https://docs.langchain.com/langsmith/self-host-terraform-aws-variables | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# AWS Terraform 변수 레퍼런스

AWS EKS의 셀프 호스팅 LangSmith를 위한 Terraform 변수 전체 레퍼런스입니다.

[AWS Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/aws)이 제공하는 모든 입력 변수의 전체 레퍼런스입니다. `terraform.tfvars`를 처음 작성하거나 기존 배포를 조정할 때 사용하세요.

변수는 두 가지 범주로 나뉩니다.

- **민감하지 않은 값**(리전, 크기, 기능 플래그): `infra/terraform.tfvars`에서 설정합니다.
- **민감한 값**(라이선스 키, 비밀번호, 암호화 키): `infra/scripts/setup-env.sh`를 통해 소싱합니다. 이 스크립트가 값을 AWS SSM Parameter Store에 기록하면 External Secrets Operator가 클러스터에 동기화합니다.

전체 설치 과정은 [배포 안내](self-host-terraform-aws-deploy.md)를 참고하세요. 모듈이 어떻게 맞물리는지는 [아키텍처 레퍼런스](self-host-terraform-aws-architecture.md)를 참고하세요.

## 핵심

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `name_prefix` | 없음 | 예 | 모든 리소스 이름의 접두사. 최대 15자이며 소문자, 숫자, 하이픈을 사용하고 문자로 시작합니다. 형식: `{prefix}-{environment}-{resource}`. |
| `environment` | `dev` | 아니요 | 환경 태그: `dev`, `staging`, `prod`, `test`, `uat`. |
| `region` | `us-west-2` | 아니요 | 모든 리소스의 AWS 리전. |
| `owner` | `""` | 아니요 | 배포를 담당하는 팀 또는 개인. 태그로 적용됩니다. |
| `cost_center` | `""` | 아니요 | 비용 센터 또는 청구 레이블. 비어 있지 않으면 태그로 적용됩니다. |
| `tags` | `{}` | 아니요 | 모든 리소스에 적용되는 추가 태그. |

## 네트워킹

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `create_vpc` | `true` | 아니요 | 새 VPC를 만듭니다. 기존 VPC를 사용하려면 `false`로 설정하세요. |
| `vpc_id` | `null` | `!create_vpc`일 때 | 기존 VPC ID. |
| `private_subnets` | `[]` | `!create_vpc`일 때 | 기존 프라이빗 서브넷 ID. |
| `public_subnets` | `[]` | `!create_vpc`이고 `alb_scheme = "internet-facing"`일 때 | 기존 퍼블릭 서브넷 ID. `internal` ALB에는 필요하지 않습니다. |
| `vpc_cidr_block` | `null` | `!create_vpc`일 때 | 기존 VPC CIDR 블록. |
| `vpc_private_subnets` | `[]` | 아니요 | `create_vpc = true`일 때 프라이빗 서브넷의 CIDR을 재정의합니다. 비어 있으면 모듈 기본값을 사용합니다. |
| `vpc_public_subnets` | `[]` | 아니요 | `create_vpc = true`일 때 퍼블릭 서브넷의 CIDR을 재정의합니다. 비어 있으면 모듈 기본값을 사용합니다. |

## EKS

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `enable_public_eks_cluster` | `true` | 아니요 | 공개 EKS API 엔드포인트를 활성화합니다. 비공개 클러스터를 사용하려면 `false`로 설정하고 `create_bastion`을 활성화해 SSM으로 배스천에서 Terraform과 Helm을 실행하세요. |
| `eks_public_access_cidrs` | `["0.0.0.0/0"]` | 아니요 | 공개 EKS API 엔드포인트에 접근할 수 있는 CIDR. 접근을 제한하려면 회사 VPN 이그레스 CIDR로 한정하세요. |
| `eks_cluster_version` | `1.34` | 아니요 | `X.Y` 형식의 EKS Kubernetes 버전. `enable_smithdb = true`이면 `smithdb_karpenter_chart_version`을 이 버전과 호환되게 유지하세요. |
| `eks_managed_node_group_defaults` | `{ami_type = "AL2023_x86_64_STANDARD"}` | 아니요 | 모든 관리형 노드 그룹에 적용되는 기본 구성. |
| `eks_managed_node_groups` | `default` 그룹 하나: `m5.4xlarge`, 최소 3 / 최대 10 | 아니요 | 관리형 노드 그룹 정의. `desired_size`를 생략하면 `min_size`가 기본값입니다. |
| `create_gp3_storage_class` | `true` | 아니요 | `gp3`를 만들고 볼륨 확장이 활성화된 기본 `StorageClass`로 설정합니다. |
| `eks_cluster_enabled_log_types` | `["api", "audit", "authenticator", "controllerManager", "scheduler"]` | 아니요 | CloudWatch로 보내는 EKS 컨트롤 플레인 로그 유형. 비활성화하려면 `[]`로 설정하세요. |
| `eks_addons` | `{}` | 아니요 | EKS 관리형 애드온 구성(`coredns`, `kube-proxy`, `vpc-cni` 등). |
| `create_langsmith_irsa_role` | `true` | 아니요 | LangSmith 파드용 IRSA 역할(S3 접근)을 만듭니다. |
| `enable_bedrock_access` | `false` | 아니요 | LangSmith 파드가 정적 AWS 키 대신 워크로드 아이덴티티로 Bedrock 모델을 호출할 수 있도록 LangSmith IRSA 역할에 Bedrock `InvokeModel` 정책을 연결합니다. `create_langsmith_irsa_role = true`가 필요합니다. |

## PostgreSQL(RDS)

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `postgres_source` | `external` | 아니요 | `external`(비공개 접근을 사용하는 RDS) 또는 `in-cluster`(Helm으로 배포). |
| `postgres_instance_type` | `db.t3.large` | 아니요 | RDS 인스턴스 클래스. |
| `postgres_storage_gb` | `10` | 아니요 | 초기 RDS 스토리지(GB). |
| `postgres_max_storage_gb` | `100` | 아니요 | 최대 RDS 스토리지(GB, 자동 확장). |
| `postgres_username` | `langsmith` | 아니요 | RDS 데이터베이스 사용자 이름. |
| `postgres_engine_version` | `16` | 아니요 | PostgreSQL 엔진 버전. PG 14는 2026년 11월에 EOL이 되며, 새 배포에는 16을 권장합니다. |
| `postgres_password` | `""` | external일 때 | RDS 마스터 비밀번호. 매개변수가 아직 없으면 `setup-env.sh`가 생성해(`openssl rand -hex 32`) SSM에 저장합니다. 첫 실행에서 직접 값을 제공하려면 스크립트를 소싱하기 전에 `TF_VAR_postgres_password`를 내보내세요. 교체하려면 `manage-ssm.sh set`을 실행한 다음, `unset TF_VAR_postgres_password`를 실행하거나 새 셸을 열고, `setup-env.sh`를 다시 소싱하고, `make apply`를 실행해 Terraform이 RDS와 `langsmith-postgres` Secret을 업데이트하게 하세요. 그런 다음 파드가 새 비밀번호를 읽도록 `kubectl rollout restart deployment -n langsmith`를 실행하세요. 8~128자여야 하며 `/`, `@`, `"`, `'`, 공백을 포함할 수 없습니다. |
| `postgres_iam_database_authentication_enabled` | `true` | 아니요 | RDS에서 IAM 데이터베이스 인증을 활성화합니다. |
| `postgres_iam_database_user` | `null` | 아니요 | IAM 인증용 데이터베이스 사용자. PostgreSQL에 `GRANT rds_iam TO <user>` 권한과 함께 존재해야 합니다. |
| `postgres_deletion_protection` | `true` | 아니요 | 실수로 RDS를 삭제하는 것을 방지합니다. 개발/테스트 환경에서는 `false`로 설정하세요. |
| `postgres_backup_retention_period` | `7` | 아니요 | 자동 RDS 백업을 보관하는 일수. `0`은 백업을 비활성화합니다. |
| `postgres_skip_final_snapshot` | `false` | 아니요 | RDS 인스턴스를 삭제할 때 최종 스냅샷을 건너뜁니다. 같은 이름으로 다시 만드는 개발/테스트 스택에서는 `true`로 설정하세요. 그렇지 않으면 삭제 시 `<name>-final` 스냅샷이 남습니다. |
| `postgres_existing_security_group_id` | `null` | 아니요 | 새 보안 그룹을 만드는 대신 기존 보안 그룹을 RDS 인스턴스에 연결합니다. Terraform은 규칙을 관리하지 않으므로 VPC CIDR의 TCP 5432를 이미 허용해야 합니다. |

## Redis(ElastiCache)

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `redis_source` | `external` | 아니요 | `external`(비공개 접근을 사용하는 ElastiCache) 또는 `in-cluster`(Helm으로 배포). |
| `redis_instance_type` | `cache.m6g.xlarge` | 아니요 | ElastiCache 노드 유형. |
| `redis_auth_token` | `""` | external일 때 | 16자 이상의 ElastiCache 인증 토큰. 매개변수가 아직 없으면 `setup-env.sh`가 생성해(`openssl rand -hex 32`) SSM에 저장합니다. 첫 실행에서 직접 값을 제공하려면 스크립트를 소싱하기 전에 `TF_VAR_redis_auth_token`을 내보내세요. 교체하려면 `manage-ssm.sh set`을 실행한 다음, `unset TF_VAR_redis_auth_token`을 실행하거나 새 셸을 열고, `setup-env.sh`를 다시 소싱하고, `make apply`를 실행해 Terraform이 ElastiCache와 `langsmith-redis` Secret을 업데이트하게 하세요. 그런 다음 파드가 새 토큰을 읽도록 `kubectl rollout restart deployment -n langsmith`를 실행하세요. |
| `redis_existing_security_group_id` | `null` | 아니요 | 새 보안 그룹을 만드는 대신 기존 보안 그룹을 ElastiCache 복제 그룹에 연결합니다. Terraform은 규칙을 관리하지 않으므로 VPC CIDR의 TCP 6379를 이미 허용해야 합니다. |

## S3

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `s3_ttl_enabled` | `true` | 아니요 | 트레이스 블롭을 만료시키는 S3 수명 주기 규칙을 활성화합니다. |
| `s3_ttl_short_days` | `14` | 아니요 | 단기 객체(`ttl_s/` 접두사)가 만료되기까지의 일수. |
| `s3_ttl_long_days` | `400` | 아니요 | 장기 객체(`ttl_l/` 접두사)가 만료되기까지의 일수. |
| `s3_kms_key_arn` | `""` | 아니요 | S3 암호화용 KMS CMK ARN. 비어 있으면 SSE-S3(AES256)를 사용합니다. |
| `s3_versioning_enabled` | `false` | 아니요 | S3 버킷 버전 관리를 활성화합니다. 이전 버전이 보관되므로 스토리지 비용이 늘어납니다. |

## TLS와 DNS

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `tls_certificate_source` | `acm` | 아니요 | TLS 소스: `acm`, `letsencrypt`(ALB를 통해 해결하는 cert-manager HTTP-01 ACME), `none`. Route 53을 통한 DNS-01 챌린지(클러스터 내 게이트웨이)에는 대신 `create_cert_manager_irsa`를 사용하세요. 둘은 함께 사용할 수 없습니다. |
| `acm_certificate_arn` | `""` | `acm`이고 `langsmith_domain`이 비어 있을 때 | 기존 ACM 인증서 ARN. Terraform이 인증서를 요청하고 검증하게 하려면 비워 두고 `langsmith_domain`을 설정하세요. |
| `letsencrypt_email` | `""` | `letsencrypt` 또는 `create_cert_manager_irsa`일 때 | Let's Encrypt ACME 등록용 이메일. |
| `langsmith_domain` | `""` | `acm`이고 `acm_certificate_arn`이 비어 있을 때 | 사용자 지정 도메인. 이 값이 설정되고 `acm_certificate_arn`이 비어 있으면 Terraform이 Route 53 호스팅 영역을 만들거나 `dns_existing_zone_id`를 사용하고, ACM 인증서를 요청하고, ALB 별칭 레코드를 만듭니다. 비어 있으면 ALB 호스트 이름을 사용합니다. |
| `dns_create_zone` | `true` | 아니요 | `langsmith_domain`용 퍼블릭 Route 53 호스팅 영역을 만듭니다. 검증 및 별칭 레코드를 `dns_existing_zone_id`에 기록하려면 `false`로 설정하세요. |
| `dns_existing_zone_id` | `""` | `dns_create_zone = false`이고, `langsmith_domain`이 설정되었으며, `acm_certificate_arn`이 비어 있을 때 | `langsmith_domain` 또는 상위 도메인의 기존 퍼블릭 Route 53 호스팅 영역 ID(`Z`로 시작). |
| `dns_include_wildcard_san` | `false` | 아니요 | ACM 인증서에 와일드카드 SAN(`*.<langsmith_domain>`)을 추가합니다. 하위 도메인에서 HTTPS를 사용하는 데 필요합니다. |
| `langsmith_namespace` | `langsmith` | 아니요 | LangSmith용 Kubernetes 네임스페이스. |

## 인그레스

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `alb_scheme` | `internet-facing` | 아니요 | ALB 스킴: `internet-facing`(퍼블릭 서브넷) 또는 `internal`(프라이빗 서브넷, VPN, 피어링, PrivateLink로 접근). |
| `alb_allowed_cidr_blocks` | `["0.0.0.0/0"]` | 아니요 | HTTP/HTTPS로 ALB에 접근할 수 있는 CIDR. 접근이 제한된 배포에서는 VPN이나 사무실 CIDR로 한정하세요. |
| `alb_access_logs_enabled` | `false` | 아니요 | 전용 S3 버킷에 대한 ALB 액세스 로깅을 활성화합니다. |
| `alb_existing_security_group_id` | `null` | 아니요 | 새 보안 그룹을 만드는 대신 기존 보안 그룹을 ALB에 연결합니다. Terraform은 규칙을 관리하지 않으므로 `alb_allowed_cidr_blocks`의 HTTP와 HTTPS를 이미 허용해야 합니다. |
| `enable_envoy_gateway` | `null` | 아니요 | Envoy Gateway를 설치합니다. 차트가 ALB 뒤에 Gateway API `HTTPRoute` 리소스를 만듭니다. 설정하지 않으면 `enable_istio_gateway` 또는 `enable_nginx_ingress`가 `true`가 아닌 한 `true`를 의미합니다. ALB 기반의 일반 Ingress를 사용하려면 `false`로 설정하세요. 네임스페이스 간 분리된 데이터 플레인 라우팅을 지원합니다. |
| `enable_nginx_ingress` | `false` | 아니요 | NGINX 인그레스 컨트롤러를 설치합니다. ALB가 `TargetGroupBinding`을 통해 NGINX 컨트롤러 파드로 전달합니다. Envoy Gateway 기본값을 끕니다. |
| `enable_istio_gateway` | `false` | 아니요 | Istio(`istio-base`, `istiod`, ALB `TargetGroupBinding` 뒤의 인그레스 게이트웨이)를 설치하고 istiod 사이드카 인젝터 웹훅을 위해 노드 보안 그룹에서 포트 15017을 엽니다. Envoy Gateway 기본값을 끕니다. |
| `create_cert_manager_irsa` | `false` | 아니요 | Route 53을 통한 cert-manager DNS-01 챌린지용 IRSA 역할과 `letsencrypt-prod` DNS-01 `ClusterIssuer`를 만듭니다(`langsmith_domain`과 `cert_manager_hosted_zone_id` 필요). Istio Gateway와 함께 사용하세요. `tls_certificate_source = "letsencrypt"`와 함께 사용할 수 없습니다. |
| `cert_manager_hosted_zone_id` | `""` | `create_cert_manager_irsa`일 때 | cert-manager DNS-01 TXT 레코드용 Route 53 호스팅 영역 ID. |

Terraform은 `enable_envoy_gateway`, `enable_istio_gateway`, `enable_nginx_ingress` 중 둘 이상을 `true`로 설정하는 구성을 거부합니다.

## ClickHouse

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `clickhouse_source` | `in-cluster` | 아니요 | `in-cluster` 또는 `external`(LangChain Managed ClickHouse). |

## SmithDB

`enable_smithdb`는 SmithDB 의존성을 프로비저닝합니다. 세 게이트에는 `enable_smithdb = true`가 필요하고, `smithdb_migration_enabled`와 `smithdb_query_enabled`에는 각각 `smithdb_ingestion_enabled = true`가 필요합니다.

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `enable_smithdb` | `false` | 아니요 | SmithDB 의존성을 프로비저닝합니다. 전용 메타스토어 RDS, S3 버킷, IRSA 역할, 로컬 NVMe 인스턴스의 Karpenter 노드 풀이 포함됩니다. |
| `smithdb_ingestion_enabled` | `false` | 아니요 | 새 쓰기를 SmithDB로 라우팅합니다. `enable_smithdb`가 필요합니다. |
| `smithdb_migration_enabled` | `false` | 아니요 | ClickHouse에서 SmithDB로의 과거 데이터 마이그레이션을 활성화합니다. `smithdb_ingestion_enabled`가 필요합니다. |
| `smithdb_query_enabled` | `false` | 아니요 | SmithDB에서 쿼리를 제공합니다. `smithdb_ingestion_enabled`가 필요합니다. |
| `langsmith_release_name` | `langsmith` | 아니요 | Helm 릴리스 이름. SmithDB IRSA 신뢰 범위를 `<release>-langsmith-smithdb`로 지정합니다. `deploy.sh`가 사용하는 릴리스와 일치해야 합니다. |
| `smithdb_metastore_source` | `create` | 아니요 | `create`(전용 RDS) 또는 `external`. 앱 데이터베이스 인스턴스와 분리된 전용 PostgreSQL 인스턴스의 빈 데이터베이스여야 합니다. |
| `smithdb_metastore_instance_class` | `db.m6g.large` | 아니요 | 메타스토어 RDS 인스턴스 클래스. |
| `smithdb_metastore_engine_version` | `18` | 아니요 | 메타스토어 PostgreSQL 버전. |
| `smithdb_metastore_allocated_storage` | `50` | 아니요 | 메타스토어 스토리지(GB). |
| `smithdb_metastore_multi_az` | `false` | 아니요 | 메타스토어를 Multi-AZ로 실행합니다. |
| `smithdb_metastore_deletion_protection` | `true` | 아니요 | 메타스토어 삭제를 방지합니다. 삭제하기 전에 `false`로 설정하세요. |
| `smithdb_metastore_backup_retention_period` | `7` | 아니요 | 메타스토어 백업 보관 일수. `0`은 백업을 비활성화합니다. |
| `smithdb_metastore_skip_final_snapshot` | `false` | 아니요 | 삭제할 때 최종 스냅샷을 건너뜁니다. |
| `smithdb_metastore_use_ssl` | `true` | 아니요 | SSL로 메타스토어에 연결합니다. |
| `smithdb_metastore_master_username` | `smithdb` | 아니요 | 생성된 메타스토어의 마스터 사용자 이름. 비밀번호는 Terraform이 생성합니다. |
| `smithdb_external_metastore_host` | `null` | `enable_smithdb`이고 `external`일 때 | 기존 메타스토어 호스트 이름. |
| `smithdb_external_metastore_port` | `5432` | 아니요 | 기존 메타스토어 포트. |
| `smithdb_external_metastore_database` | `smithdb` | 아니요 | 기존 메타스토어 데이터베이스 이름. |
| `smithdb_external_metastore_username` | `null` | `enable_smithdb`이고 `external`일 때 | 기존 메타스토어 사용자 이름. |
| `smithdb_external_metastore_password` | `null` | `enable_smithdb`이고 `external`일 때 | 기존 메타스토어 비밀번호. 민감한 값이므로 `TF_VAR_smithdb_external_metastore_password`로 설정하세요. |
| `smithdb_existing_metastore_security_group_id` | `null` | 아니요 | 생성된 메타스토어에 기존 보안 그룹을 연결합니다. |
| `smithdb_manage_byo_security_group_rules` | `false` | 아니요 | Terraform이 EKS 노드에서 오는 TCP 5432 규칙을 기존 보안 그룹에 추가하도록 허용합니다. |
| `smithdb_bucket_name` | `""` | 아니요 | 버킷 이름. 비어 있으면 `{name_prefix}-{environment}-smithdb-{suffix}`를 생성합니다. |
| `smithdb_s3_versioning_enabled` | `false` | 아니요 | 버킷 버전 관리를 활성화합니다. |
| `smithdb_s3_force_destroy` | `false` | 아니요 | 비어 있지 않은 버킷의 삭제를 허용합니다. 테스트 스택에만 사용하세요. |
| `smithdb_karpenter_chart_version` | `1.6.3` | 아니요 | Karpenter 차트 버전. `eks_cluster_version`과 맞아야 합니다(1.34는 1.6 이상, 1.35는 1.9 이상, 1.36은 1.13 필요). |
| `smithdb_karpenter_ami_alias` | `al2023@latest` | 아니요 | `EC2NodeClass` AMI 별칭. |
| `smithdb_node_arch` | `amd64` | 아니요 | `amd64` 또는 `arm64`. |
| `smithdb_capacity_type` | `["on-demand"]` | 아니요 | Karpenter 용량 유형. 온디맨드를 권장합니다. |
| `smithdb_instance_store_sizes` | `["4xlarge", "8xlarge", "16xlarge"]` | 아니요 | 인스턴스 스토어 풀에서 허용되는 크기. |
| `smithdb_instance_store_min_local_nvme_gib` | `800` | 아니요 | 인스턴스 스토어 노드당 최소 로컬 NVMe(GiB). |
| `smithdb_instance_store_limits` | `{cpu = 512, memory = "4096Gi"}` | 아니요 | 인스턴스 스토어 풀의 CPU와 메모리 상한. |
| `smithdb_compute_sizes` | `["2xlarge", "4xlarge", "8xlarge"]` | 아니요 | 컴퓨팅 풀에서 허용되는 크기. |
| `smithdb_compute_limits` | `{cpu = 256, memory = "1024Gi"}` | 아니요 | 컴퓨팅 풀의 CPU와 메모리 상한. |
| `smithdb_node_root_volume_size_gb` | `100` | 아니요 | SmithDB 노드의 루트 EBS 크기(GB). |

## 배스천(비공개 클러스터)

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `create_bastion` | `false` | 아니요 | SSM Session Manager 또는 SSH로 비공개 클러스터에 접근하기 위한 EC2 배스천을 만듭니다. `bastion_enable_ssh = true`가 아니면 프라이빗 서브넷에서 실행됩니다. |
| `bastion_instance_type` | `t3.micro` | 아니요 | 배스천의 EC2 인스턴스 유형. |
| `bastion_key_name` | `null` | 아니요 | SSH용 EC2 키 페어. 비어 있으면 SSM Session Manager만 사용합니다. |
| `bastion_enable_ssh` | `false` | 아니요 | 배스천 보안 그룹에서 포트 22를 열고 배스천을 공인 IP가 있는 퍼블릭 서브넷에 배치합니다. |
| `bastion_ssh_allowed_cidrs` | `[]` | 아니요 | 배스천에 SSH로 접속할 수 있는 CIDR. `bastion_enable_ssh = true`일 때만 사용됩니다. |
| `bastion_root_volume_size_gb` | `20` | 아니요 | 배스천의 루트 EBS 볼륨 크기(GB). |
| `bastion_existing_security_group_id` | `null` | 아니요 | 새 보안 그룹을 만드는 대신 기존 보안 그룹을 배스천에 연결합니다. Terraform은 규칙을 관리하지 않습니다. |

## 보안과 감사

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `create_cloudtrail` | `false` | 아니요 | AWS API 호출을 S3에 기록하는 CloudTrail 추적을 만듭니다. 계정 수준 또는 조직 수준 추적이 이미 있으면 건너뛰세요. |
| `cloudtrail_multi_region` | `true` | 아니요 | 모든 리전의 API 호출을 기록합니다. |
| `cloudtrail_log_retention_days` | `365` | 아니요 | S3에 CloudTrail 로그를 보관하는 일수. `0`은 무기한 보관합니다. |
| `create_waf` | `false` | 아니요 | WAFv2 Web ACL을 ALB에 연결합니다(OWASP Top 10, IP 평판, 악성 입력에 대한 AWS 관리형 규칙). 비용: 기본 월 약 `$8`~`$10`. |
| `create_firewall` | `false` | 아니요 | FQDN 기반 이그레스 필터링을 위해 AWS Network Firewall을 배포합니다. `create_vpc = true`가 필요합니다. 비용: 엔드포인트당 약 `$0.395/hr`에 `$0.065/GB` 추가. |
| `firewall_allowed_fqdns` | `["beacon.langchain.com"]` | 아니요 | `create_firewall = true`일 때 아웃바운드 트래픽이 허용되는 도메인. TLS SNI와 HTTP Host 헤더와 대조합니다. 다른 모든 대상은 차단됩니다. |
| `firewall_subnet_cidr` | `10.0.64.0/21` | 아니요 | 방화벽 서브넷의 CIDR. VPC CIDR 안에 있어야 하며 프라이빗 서브넷(기본값 `10.0.0.0/21`, `10.0.8.0/21`, `10.0.16.0/21`)이나 퍼블릭 서브넷(기본값 `10.0.40.0/21`, `10.0.48.0/21`, `10.0.56.0/21`)과 겹치지 않아야 합니다. |

## 크기 조정과 기능 플래그

이 표의 `sizing_profile`과 `enable_*` 플래그는 Helm 오버레이 파일을 선택하는 `init-values.sh`와 `deploy.sh`가 읽습니다. Terraform은 전용 데이터베이스가 필요한 경우에만 플래그에 따라 동작합니다. `fleet_storage = "external"`인 `enable_fleet`, 해당 `*_storage = "external"`인 `enable_insights` 또는 `enable_polly`, 그리고 `enable_standalone_insights` 또는 `enable_standalone_polly`가 이에 해당합니다. 이 경우 Terraform은 데이터베이스 초기화 Job과 Kubernetes 시크릿을 만들며, plan 시점의 사전 조건으로 `postgres_source`와 `redis_source`가 `external`이어야 합니다.

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `sizing_profile` | `default` | 아니요 | Helm 크기 조정: `production`, `production-large`, `dev`, `minimum`, `default`. |
| `langsmith_helm_chart_version` | `""` | 아니요 | LangSmith Helm 차트를 정확한 `0.17.x` 패치로 고정합니다. 비어 있으면 최신 v17 패치를 배포합니다. 유효성 검사는 다른 계열을 거부합니다. `CHART_VERSION` 환경 변수가 이를 재정의합니다. `v0.16.*` 모듈 릴리스에서는 `0.16.x` 패치를 사용하세요. |
| `enable_deployments` | `false` | 아니요 | Agent Server 호스팅(listener, operator, host-backend)을 활성화합니다. Deployments 라이선스 권한이 필요합니다. |
| `enable_fleet` | `false` | 아니요 | Fleet과 필요한 host-backend를 활성화합니다. `enable_deployments`가 필요하지 않습니다. `fleet_storage = "external"`(기본값)이면 `postgres_source`와 `redis_source`가 `external`이어야 합니다. `enable_agent_builder`를 대체합니다. |
| `fleet_storage` | `external` | 아니요 | Fleet이 PostgreSQL과 Redis 데이터를 보관하는 위치: `external`(`postgres_source`와 `redis_source`가 `external`이어야 함) 또는 `in-cluster`. |
| `enable_insights` | `false` | 아니요 | Insights(AI 기반 트레이스 분석)를 활성화합니다. Insights 권한이 필요합니다. 스토리지는 `insights_storage`를 따릅니다. |
| `insights_storage` | `in-cluster` | 아니요 | Insights가 PostgreSQL과 Redis 데이터를 보관하는 위치: `in-cluster`(차트 StatefulSet) 또는 `external`(공유 RDS와 ElastiCache의 전용 데이터베이스. `postgres_source`와 `redis_source`가 `external`이어야 함). |
| `enable_polly` | `false` | 아니요 | [Engine chat](https://docs.langchain.com/langsmith/ask-engine)(이전 명칭 LangSmith Chat 및 Polly)을 활성화합니다. `enable_deployments`가 필요하지 않습니다. Engine과의 채팅이 포함된 라이선스가 필요합니다. 스토리지는 `polly_storage`를 따릅니다. |
| `polly_storage` | `in-cluster` | 아니요 | Engine chat이 PostgreSQL과 Redis 데이터를 보관하는 위치: `in-cluster` 또는 `external`(`insights_storage`와 같은 규칙). |
| `enable_standalone_polly` | `false` | 아니요 | `polly_storage = "external"`인 `enable_polly = true`의 레거시 단축 설정으로, 공유 RDS와 ElastiCache의 전용 데이터베이스를 사용합니다. `postgres_source`와 `redis_source`가 `external`이어야 합니다. |
| `enable_standalone_insights` | `false` | 아니요 | `insights_storage = "external"`인 `enable_insights = true`의 레거시 단축 설정으로, 공유 RDS와 ElastiCache의 전용 데이터베이스를 사용합니다. ClickHouse는 여전히 필요합니다. `postgres_source`와 `redis_source`가 `external`이어야 합니다. |
| `enable_usage_telemetry` | `false` | 아니요 | 확장 사용량 텔레메트리 보고를 활성화합니다. |
| `enable_sso_oidc` | `false` | 아니요 | 임의의 OIDC 제공자를 통한 SSO를 활성화하고 기본 인증을 끕니다. 먼저 `infra/scripts/manage-ssm.sh set`으로 `oauth-client-id`, `oauth-client-secret`, `oauth-issuer-url`을 SSM에 저장하세요. 이 값이 없으면 `make init-values`가 실패합니다. 첫 설치 후 조직 관리자 접근이 확인된 다음에만 켜세요. |

!!! warning

    `enable_agent_builder`는 차트 v16에서 제거되었습니다. `true`로 설정하면 `terraform plan`에서 유효성 검사에 실패하므로 `enable_agent_builder = true`를 `enable_fleet = true`로 바꾸세요.

## 샌드박스

| 변수 | 기본값 | 필수 | 설명 |
|---|---|---|---|
| `enable_sandboxes` | `false` | 아니요 | LangSmith Sandboxes의 사전 요구 사항인 전용 JuiceFS 메타데이터 ElastiCache, `sandbox-host` 노드 그룹, JuiceFS 구성 시크릿을 프로비저닝합니다. 샌드박스 호스트에는 사용 가능한 KVM(`/dev/kvm`), 즉 베어메탈 또는 중첩 가상화 x86_64 유형이 필요합니다. LangSmith Helm 차트 v16 이상이 필요합니다. |
| `sandbox_host_node_count` | `1` | 아니요 | 고정된 sandbox-host 노드 수. 최소 `1`. |
| `sandbox_host_instance_types` | `["m5d.metal"]` | 아니요 | sandbox-host 노드 그룹의 인스턴스 유형. KVM을 제공해야 합니다. 인스턴스 스토어가 없는 유형에서는 `sandbox_host_local_nvme_bootstrap_enabled = false`로 설정하세요. |
| `sandbox_host_local_nvme_bootstrap_enabled` | `true` | 아니요 | 로컬 NVMe 인스턴스 스토어 장치를 포맷합니다. 첫 번째는 스왑으로, 나머지는 JuiceFS 캐시로 사용합니다. |
| `sandbox_host_local_nvme_expected_device_count` | `4` | 아니요 | 각 호스트에 있어야 하는 인스턴스 스토어 NVMe 장치 수. 인스턴스 유형과 일치해야 합니다. |
| `sandbox_host_node_group_overrides` | `{}` | 아니요 | 생성된 sandbox-host 노드 그룹에 병합되는 고급 재정의. |
| `sandbox_juicefs_name` | `sandbox-juicefs` | 아니요 | 샌드박스 스냅샷과 파일 시스템 상태용 JuiceFS 볼륨 이름. |
| `sandbox_juicefs_redis_instance_type` | `cache.m6g.large` | 아니요 | JuiceFS 메타데이터 Redis의 ElastiCache 노드 유형. |
| `sandbox_juicefs_redis_snapshot_retention_limit` | `7` | 아니요 | JuiceFS 메타데이터 Redis의 자동 스냅샷 보관 일수, `0`~`35`. |
| `sandbox_juicefs_csi_config_secret_name` | `juicefs-csi-config` | 아니요 | Terraform이 LangSmith 네임스페이스에 만드는 JuiceFS 구성 시크릿의 이름으로, `name`, `metaurl`, `storage`, `bucket` 키가 있습니다. 차트에 `sandboxes.juicefs.existingSecretName`(차트 v16: `sandboxes.juicefs.csi.existingSecretName`)으로 전달됩니다. |
| `sandbox_juicefs_csi_config_secret_revision` | `1` | 아니요 | 쓰기 전용 JuiceFS 구성 시크릿을 다시 쓰려면 값을 늘리세요. 다시 쓰기는 `sandbox-host`를 재시작하지 않으므로 적용 후 재시작하세요. 예를 들어 기본 릴리스 이름과 네임스페이스에서는 `kubectl rollout restart deployment/langsmith-sandbox-host -n langsmith`를 실행합니다. |
| `sandbox_service_url_base_url` | `""` | 아니요 | 샌드박스 내부에서 실행되는 HTTP 서비스의 기본 URL. 호스트에 대한 와일드카드 DNS와 TLS가 필요합니다. |

## 민감한 값(`setup-env.sh`로 설정)

`infra/scripts/setup-env.sh`를 소싱하면 `/langsmith/{name_prefix}-{environment}/` 아래의 SSM Parameter Store에서 각 값을 읽습니다. 첫 실행에서는 값을 생성하거나 입력을 요청해 SSM에 저장하고, External Secrets Operator가 SSM을 클러스터에 동기화합니다. Terraform은 `postgres_password`, `redis_auth_token`, `sandbox_juicefs_redis_auth_token`만 읽습니다. 다른 `TF_VAR_*` 값은 선언되어 있지만 사용되지 않으므로 `terraform.tfvars`의 값은 SSM에 도달하지 않습니다. 직접 값을 제공하려면 스크립트를 소싱하기 전에 내보내세요. 스크립트는 매개변수가 아직 없을 때만 SSM에 기록합니다. 내보낸 값은 Terraform에서도 SSM보다 우선합니다. 저장된 값을 변경하려면 `manage-ssm.sh set`을 실행하세요. Terraform이 읽는 세 값의 경우 `setup-env.sh`가 이미 내보낸 변수를 다시 읽지 않으므로, 변수를 해제하거나 새 셸을 열고, `setup-env.sh`를 다시 소싱하고, RDS와 ElastiCache 자격 증명이 일치하도록 `make apply`를 실행하세요. 그런 다음 변경된 자격 증명을 읽는 배포를 재시작하세요.

| 변수 | 설명 |
|---|---|
| `LANGSMITH_LICENSE_KEY` | Terraform 변수가 아닌 환경 변수. Enterprise 라이선스 키. 첫 실행에서 입력을 요청합니다. |
| `LANGSMITH_ADMIN_PASSWORD` | 환경 변수. 최초 조직 관리자 비밀번호. 입력을 요청합니다. 소문자, 대문자, 기호를 포함해 최소 12자. |
| `LANGSMITH_ADMIN_EMAIL` | 환경 변수. 최초 조직 관리자 이메일. 입력을 요청합니다. |
| `postgres_password` | RDS 마스터 비밀번호. 자동 생성. Terraform이 읽습니다. |
| `redis_auth_token` | ElastiCache 인증 토큰. 자동 생성. Terraform이 읽습니다. |
| `langsmith_api_key_salt` | API 키 해싱용 솔트. 자동 생성. 변경하면 모든 API 키가 무효화됩니다. |
| `langsmith_jwt_secret` | 기본 인증 세션용 JWT 시크릿. 자동 생성. 변경하면 모든 사용자가 로그아웃됩니다. |
| `langsmith_deployments_encryption_key` | Agent Server 호스팅용 Fernet 키. 자동 생성. 절대 변경하면 안 됩니다. |
| `langsmith_agent_builder_encryption_key` | Fleet용 Fernet 키(호환성을 위해 이름 유지). 자동 생성. 절대 변경하면 안 됩니다. |
| `langsmith_insights_encryption_key` | Insights용 Fernet 키. 자동 생성. 절대 변경하면 안 됩니다. |
| `langsmith_polly_encryption_key` | Engine chat(이전 명칭 LangSmith Chat 및 Polly)용 Fernet 키. 자동 생성. 절대 변경하면 안 됩니다. |
| `sandbox_juicefs_redis_auth_token` | JuiceFS 메타데이터 Redis 인증 토큰. `enable_sandboxes = true`일 때 자동 생성. Terraform이 읽습니다. |
| `sandbox_callback_signing_jwk` | 샌드박스 콜백용 Ed25519 개인 JWK. `enable_sandboxes = true`일 때 자동 생성. |
