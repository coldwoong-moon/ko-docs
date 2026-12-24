<!-- 원문: https://arize.com/docs/phoenix/self-hosting/configuration/using-amazon-aurora | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Amazon Aurora 사용하기

Phoenix는 Amazon Aurora/RDS에 대한 PostgreSQL 연결에서 IAM 데이터베이스 인증을 지원합니다.

!!! info

    PostgreSQL(Aurora/RDS)용 IAM 데이터베이스 인증은 Phoenix **12.9.0**부터 사용할 수 있습니다. 이 버전 이상을 사용하세요.

먼저 인스턴스(EC2/ECS/EKS)에 연결된 IAM 역할을 사용하거나 `AWS_ACCESS_KEY_ID`와 `AWS_SECRET_ACCESS_KEY`를 설정해 Phoenix가 유효한 AWS 자격 증명으로 실행되게 하세요. `AWS_DEFAULT_REGION`은 반드시 설정해야 합니다.

IAM 역할에는 `rds-db:connect` 정책이 연결되어 있어야 합니다.

```bash
# Standard AWS configuration
export AWS_DEFAULT_REGION=us-east-2  ## REQUIRED
export AWS_ACCESS_KEY_ID=your_key
export AWS_SECRET_ACCESS_KEY=your_secret
# OR use ~/.aws/credentials and ~/.aws/config
# OR use IAM role (EC2/ECS/EKS)
```

그런 다음 IAM 기반 인증으로 Amazon Aurora/RDS 인스턴스를 사용하도록 Phoenix를 설정하세요. 토큰 수명을 조정할 필요는 없습니다. Phoenix는 새 데이터베이스 연결마다 새 IAM 토큰을 생성합니다.

```bash
# Enable IAM authentication
export PHOENIX_POSTGRES_USE_AWS_IAM_AUTH=true

# Database connection
export PHOENIX_POSTGRES_HOST=mydb.us-east-2.rds.amazonaws.com
export PHOENIX_POSTGRES_USER=iam_db_user
export PHOENIX_POSTGRES_DB=phoenix
```
