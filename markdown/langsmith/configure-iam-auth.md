<!-- 원문: https://docs.langchain.com/langsmith/configure-iam-auth | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 데이터 저장소의 IAM 인증 구성하기

Agent Server가 PostgreSQL과 Redis 인증에 클라우드 워크로드 ID를 사용하도록 구성합니다.

Agent Server는 클라우드 워크로드 ID를 사용해 런타임에 수명이 짧은 PostgreSQL 자격 증명과 Redis 자격 증명을 생성할 수 있습니다. 이렇게 하면 배포 구성에서 정적 데이터베이스 비밀번호와 캐시 비밀번호가 사라집니다. 연결 동작과 풀링 동작은 그대로 유지됩니다.

!!! note

    데이터 저장소 IAM 인증에는 `langgraph-api>=0.12.0`이 필요합니다.

## 지원되는 서비스

| 제공자 값 | PostgreSQL | Redis | 자격 증명 소스 |
|----------------|------------|-------|-------------------|
| `aws` | Amazon RDS 또는 Aurora PostgreSQL | Amazon ElastiCache 프로비저닝된 캐시 클러스터 또는 복제 그룹 | AWS SDK 기본 자격 증명 체인 |
| `azure` | Azure Database for PostgreSQL Flexible Server | Azure Managed Redis 또는 Azure Cache for Redis | Microsoft Entra `DefaultAzureCredential` |
| `gcp` | Cloud SQL for PostgreSQL | Memorystore for Redis Cluster | Google 애플리케이션 기본 자격 증명(ADC) |

!!! warning

    GCP PostgreSQL 제공자는 Cloud SQL을 지원합니다. 다른 토큰 범위가 필요한 AlloyDB는 지원하지 않습니다.

제공자 설정은 인증만 제어합니다. Agent Server를 시작하기 전에 네트워크 접근, TLS, 데이터베이스 사용자, 캐시 사용자, 제공자 권한을 구성하세요.

## IAM 인증 활성화하기

IAM 인증을 활성화하려면 다음과 같이 합니다.

1. 관리형 데이터 저장소에서 IAM 인증이나 ID 기반 인증을 활성화합니다.
2. 데이터베이스 또는 캐시 주체를 만들고 Agent Server에 필요한 권한만 부여합니다.
3. 모든 Agent Server API 프로세스와 큐 프로세스에서 워크로드 ID 자격 증명을 사용할 수 있게 합니다.
4. 주체 이름은 있고 정적 비밀번호는 없는 연결 URI를 설정합니다.
5. 해당하는 제공자 선택자를 `aws`, `azure`, `gcp` 중 하나로 설정합니다.

    ```shell
    AGENT_POSTGRES_IAM_AUTH_PROVIDER=<provider>
    AGENT_REDIS_IAM_AUTH_PROVIDER=<provider>
    ```

PostgreSQL이나 Redis 또는 둘 다에 대해 IAM 인증을 활성화할 수 있습니다. 선택자를 설정하지 않으면 Agent Server는 해당 데이터 저장소의 연결 URI에 있는 비밀번호를 계속 사용합니다.

배포 유형에 따라 다음 연결 URI 변수를 사용하세요.

| 배포 | PostgreSQL URI | Redis URI |
|------------|----------------|-----------|
| 독립형 Agent Server | `DATABASE_URI` | `REDIS_URI` |
| 컨트롤 플레인이 있는 셀프 호스팅 배포 | `POSTGRES_URI_CUSTOM` | `REDIS_URI_CUSTOM` |

연결 URI는 다음 요구 사항을 충족해야 합니다.

- **전송 보안**: PostgreSQL에는 `sslmode=require` 또는 더 엄격한 검증 모드를, Redis에는 `rediss://`를 사용하세요.
- **문자 인코딩**: 사용자 이름의 URI 예약 문자는 퍼센트 인코딩하세요. 예를 들어 `@`는 `%40`으로 씁니다.
- **사설 인증 기관**: Redis TLS가 사설 인증 기관을 사용한다면 `REDIS_TLS_CA_CERT`를 base64로 인코딩한 PEM CA 번들로 설정하세요.
- **클러스터 모드**: Redis 서비스가 클러스터 모드를 사용한다면 `REDIS_CLUSTER=true`도 설정하세요.

## AWS 구성하기

Agent Server는 AWS SDK 기본 자격 증명 체인을 사용해 RDS 인증 토큰과 ElastiCache SigV4 인증 토큰을 만듭니다.

Agent Server를 구성하기 전에 다음을 수행하세요.

- RDS 또는 Aurora PostgreSQL에 대해 [IAM 데이터베이스 인증을 활성화](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.IAMDBAuth.html)합니다. 데이터베이스 사용자에게 `rds_iam` 역할을 부여하고, 워크로드 ID에 해당 사용자에 대한 `rds-db:connect`를 부여합니다.
- ElastiCache 사용자에 대해 [IAM 인증을 활성화](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/auth-iam.html)합니다. ElastiCache 캐시 또는 복제 그룹과 ElastiCache 사용자 모두에 대해 워크로드 ID에 `elasticache:Connect`를 부여합니다.
- EKS Pod Identity, 서비스 계정용 IAM 역할(IRSA), 인스턴스 프로파일 또는 다른 AWS SDK 자격 증명 소스로 AWS 자격 증명을 구성합니다. `AWS_REGION` 또는 `AWS_DEFAULT_REGION`을 데이터 저장소의 리전으로 설정합니다.

연결 URI에 데이터베이스 사용자 이름을 설정합니다.

```shell
AWS_REGION=<region>
AGENT_POSTGRES_IAM_AUTH_PROVIDER=aws
AGENT_REDIS_IAM_AUTH_PROVIDER=aws
DATABASE_URI="postgresql://<rds-user>@<rds-endpoint>:5432/<database>?sslmode=require"
REDIS_URI="rediss://<elasticache-iam-user>@<elasticache-endpoint>:6379"
```

Redis 사용자 이름은 IAM이 활성화된 ElastiCache 사용자와 일치해야 합니다. Agent Server는 프로비저닝된 ElastiCache 캐시 클러스터와 복제 그룹을 지원합니다. ElastiCache IAM 인증에는 전송 중 암호화와 Valkey 7.2 이상 또는 Redis OSS 7.0 이상이 필요합니다.

## Azure 구성하기

Agent Server는 `DefaultAzureCredential`을 사용해 PostgreSQL과 Redis용 Microsoft Entra 토큰을 얻습니다. 자격 증명 체인은 Azure Workload Identity, 관리 ID, 서비스 주체를 지원합니다.

Agent Server를 구성하기 전에 다음을 수행하세요.

- Azure Database for PostgreSQL Flexible Server에 대해 [Microsoft Entra 인증을 구성](https://learn.microsoft.com/azure/postgresql/security/security-connect-with-managed-identity)합니다. 관리 ID 또는 서비스 주체를 위한 데이터베이스 역할을 만듭니다. 그 역할 이름을 PostgreSQL URI 사용자 이름으로 사용합니다.
- Azure Managed Redis에 대해 [Microsoft Entra 인증](https://learn.microsoft.com/azure/redis/entra-for-authentication)과 데이터 접근 정책을 구성합니다. 관리 ID 또는 서비스 주체의 객체 ID를 Redis URI 사용자 이름으로 사용합니다.
- 각 Agent Server 워크로드에 대해 Azure Workload Identity, 관리 ID 또는 다른 `DefaultAzureCredential` 소스를 구성합니다.

연결 URI에 Microsoft Entra 주체 식별자를 설정합니다.

```shell
AGENT_POSTGRES_IAM_AUTH_PROVIDER=azure
AGENT_REDIS_IAM_AUTH_PROVIDER=azure
DATABASE_URI="postgresql://<entra-principal-name>@<postgres-host>:5432/<database>?sslmode=require"
REDIS_URI="rediss://<entra-object-id>@<redis-host>:<port>"
```

클러스터 모드의 Azure Managed Redis를 사용할 때는 `REDIS_CLUSTER=true`를 설정하세요. Agent Server는 토큰이 만료되기 전에 Microsoft Entra 토큰을 갱신하고 열려 있는 Redis 연결을 다시 인증합니다.

## GCP 구성하기

Agent Server는 Google ADC를 사용해 Cloud SQL 로그인 토큰과 Memorystore 액세스 토큰을 얻습니다. ADC는 GKE Workload Identity Federation, 연결된 서비스 계정, 서비스 계정 가장, `GOOGLE_APPLICATION_CREDENTIALS`를 지원합니다.

Agent Server를 구성하기 전에 다음을 수행하세요.

- [Cloud SQL IAM 데이터베이스 인증을 구성](https://cloud.google.com/sql/docs/postgres/iam-logins)하고, IAM 주체를 데이터베이스 사용자로 추가하고, `roles/cloudsql.instanceUser`를 부여합니다. 데이터베이스 권한은 별도로 부여합니다.
- [Memorystore IAM 인증을 구성](https://cloud.google.com/memorystore/docs/cluster/manage-iam-auth)하고 워크로드 ID에 `roles/redis.dbConnectionUser`를 부여합니다.
- 각 Agent Server 워크로드에 대해 ADC를 구성합니다. 서비스 계정 키보다 Workload Identity Federation이나 연결된 서비스 계정을 우선 사용하세요.

PostgreSQL URI에 Cloud SQL IAM 데이터베이스 사용자를 설정합니다. Memorystore는 `default` Redis 사용자 이름만 지원합니다.

```shell
AGENT_POSTGRES_IAM_AUTH_PROVIDER=gcp
AGENT_REDIS_IAM_AUTH_PROVIDER=gcp
DATABASE_URI="postgresql://<cloud-sql-iam-user>@<cloud-sql-host>:5432/<database>?sslmode=require"
REDIS_URI="rediss://default@<memorystore-discovery-endpoint>:<port>"
REDIS_CLUSTER=true
```

서비스 계정의 경우 Cloud SQL 데이터베이스 사용자 이름은 `.gserviceaccount.com` 접미사를 뺀 이메일 주소입니다.

## 독립형 Helm 차트 구성하기

Kubernetes의 [독립형 Agent Server 배포](deploy-standalone-server.md)에서는 모든 Agent Server 워크로드에 제공자 선택자를 설정하세요. 별도의 큐 배포가 활성화되어 있다면 API 배포와 큐 배포를 같은 ID와 환경 변수로 구성하세요.

다음 예제는 두 데이터 저장소에 모두 AWS를 사용합니다. 다른 클라우드 제공자를 사용할 때는 각 제공자 값을 `azure`나 `gcp`로 설정하세요.

```yaml
postgres:
  external:
    enabled: true
    connectionUrl: "postgresql://<database-user>@<postgres-host>:5432/<database>?sslmode=require"
redis:
  external:
    enabled: true
    connectionUrl: "rediss://<redis-user>@<redis-host>:<port>"

apiServer:
  deployment:
    extraEnv:
      - name: AGENT_POSTGRES_IAM_AUTH_PROVIDER
        value: "aws"
      - name: AGENT_REDIS_IAM_AUTH_PROVIDER
        value: "aws"

queue:
  enabled: true
  deployment:
    extraEnv:
      - name: AGENT_POSTGRES_IAM_AUTH_PROVIDER
        value: "aws"
      - name: AGENT_REDIS_IAM_AUTH_PROVIDER
        value: "aws"
```

클라우드 제공자의 워크로드 ID 메커니즘으로 `apiServer.serviceAccount`와 `queue.serviceAccount`를 구성하세요. 두 워크로드 모두 자격 증명을 얻고 데이터 저장소에 연결할 수 있어야 합니다.

## 함께 보기

- [독립형 서버 셀프 호스팅하기](deploy-standalone-server.md)
- [셀프 호스팅 Agent Server 환경 변수](env-var-self-hosted.md)
- [셀프 호스팅 플랫폼 기능](https://docs.langchain.com/langsmith/self-hosted-platform-features)
- [배포별 ID](https://docs.langchain.com/langsmith/self-hosted-deployment-identities)
- [확장을 위한 Agent Server 구성하기](agent-server-scale.md)
