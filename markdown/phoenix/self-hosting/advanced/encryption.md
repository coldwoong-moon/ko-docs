<!-- 원문: https://arize.com/docs/phoenix/self-hosting/advanced/encryption | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 암호화

셀프 호스팅 Phoenix 배포의 전송 중 암호화(TLS/HTTPS), 저장 시 암호화, 애플리케이션 수준 암호화

## 개요

프로덕션 Phoenix 배포에는 세 가지 암호화 계층이 있습니다.

1. **[전송 중 암호화](#encryption-in-transit-tls-https)**: 클라이언트와 Phoenix 사이, 그리고 Phoenix와 데이터베이스 사이의 TLS/HTTPS
2. **[저장 시 암호화](#encryption-at-rest)**: 데이터를 담는 데이터베이스와 저장소의 암호화
3. **[애플리케이션 수준 암호화](#application-level-encryption)**: Phoenix가 민감한 값이 데이터베이스에 도달하기 전에 해시하고 암호화하는 방식

아직 보지 않았다면 [Phoenix 아키텍처](../architecture.md)를 살펴보세요. PostgreSQL 데이터베이스를 백엔드로 하는 단일 서버 컨테이너입니다.

## 전송 중 암호화(TLS / HTTPS)

Phoenix는 UI, REST/GraphQL API, OTLP 트레이스 수집을 HTTP(포트 `6006`)로, 선택적으로 OTLP를 gRPC(포트 `4317`)로 제공합니다. 프로덕션에서는 이 트래픽을 항상 암호화해야 합니다. 흔히 쓰는 방법은 세 가지입니다.

### 옵션 1: 로드 밸런서 / 인그레스에서 종료

로드 밸런서나 인그레스 컨트롤러(예: AWS ALB, NGINX Ingress)에서 TLS를 종료하고, 복호화된 트래픽을 HTTP로 Phoenix 컨테이너에 전달합니다.

- **장점:** 인증서 관리를 보통 클라우드 제공자가 처리합니다. 가장 흔하고 간단한 구성입니다.
- **단점:** 로드 밸런서와 Phoenix 컨테이너 사이의 트래픽이 암호화되지 않습니다(다만 보통 사설 네트워크로 한정됩니다).

### 옵션 2: Phoenix 서버의 네이티브 TLS

리버스 프록시 없이 Phoenix가 직접 TLS를 종료할 수 있습니다.

```bash
export PHOENIX_TLS_ENABLED=true
export PHOENIX_TLS_CERT_FILE=/etc/ssl/certs/phoenix.crt
export PHOENIX_TLS_KEY_FILE=/etc/ssl/private/phoenix.key
```

| 환경 변수 | 설명 |
| :------------------------------ | :------------------------------------------------------------------- |
| `PHOENIX_TLS_ENABLED` | HTTP와 gRPC 서버 모두에 TLS를 활성화합니다 |
| `PHOENIX_TLS_ENABLED_FOR_HTTP` | HTTP 서버에만 TLS를 활성화합니다(`PHOENIX_TLS_ENABLED`를 재정의) |
| `PHOENIX_TLS_ENABLED_FOR_GRPC` | gRPC 서버에만 TLS를 활성화합니다(`PHOENIX_TLS_ENABLED`를 재정의) |
| `PHOENIX_TLS_CERT_FILE` | TLS 인증서 파일(PEM)의 경로 |
| `PHOENIX_TLS_KEY_FILE` | TLS 개인 키 파일(PEM)의 경로 |
| `PHOENIX_TLS_KEY_FILE_PASSWORD` | 개인 키 파일이 암호화된 경우의 비밀번호 |
| `PHOENIX_TLS_CA_FILE` | 클라이언트 인증서를 검증하는 데 사용하는 CA 인증서의 경로 |
| `PHOENIX_TLS_VERIFY_CLIENT` | 클라이언트 인증서를 요구하고 검증합니다(상호 TLS) |

클라이언트가 `https://`를 가리키게 하는 것을 잊지 마세요(사설 CA를 사용한다면 CA 인증서도 설정하세요).

### 옵션 3: 서비스 메시 사이드카

Kubernetes 환경에서는 서비스 메시(예: Istio, Linkerd)가 상호 TLS로 모든 파드 간 트래픽을 투명하게 암호화할 수 있습니다.

- **장점:** 애플리케이션 설정 없이 클러스터 안에서 종단 간 암호화를 제공합니다.
- **단점:** 운영 복잡도가 늘어나고 서비스 메시 개념에 익숙해야 합니다.

### 데이터베이스 연결 암호화하기

데이터베이스가 Phoenix 호스트나 클러스터 밖에서 실행된다면 Phoenix와 PostgreSQL 사이의 트래픽도 암호화해야 합니다. Phoenix는 연결 문자열에서 표준 PostgreSQL SSL 매개변수(`sslmode`, `sslrootcert`, `sslcert`, `sslkey`, `sslpassword`)를 지원합니다.

```bash
export PHOENIX_SQL_DATABASE_URL="postgresql://user:password@db.example.com:5432/phoenix?sslmode=verify-full&sslrootcert=/etc/ssl/certs/ca.pem"
```

!!! note

    [AWS RDS IAM 인증](../configuration/using-amazon-aurora.md)이나 [Azure 관리 ID](../configuration/using-azure-managed-identity.md)를 사용하면 SSL이 자동으로 강제되며 비활성화할 수 없습니다.

### 기타 암호화된 연결

- **LDAP:** 프로덕션에서는 `PHOENIX_LDAP_TLS_MODE=starttls`(기본값) 또는 `ldaps`를 사용하세요. [인증](../features/authentication.md)을 참고하세요.
- **SMTP:** 서버 인증서는 기본적으로 검증됩니다(`PHOENIX_SMTP_VALIDATE_CERTS=true`). [이메일](../features/email.md)을 참고하세요.
- **아웃바운드 LLM 제공자 호출**은 HTTPS를 사용합니다. Phoenix가 접근할 수 있는 엔드포인트를 제어하려면 [네트워크 보안](../security/network-security.md)을 참고하세요.

## 저장 시 암호화

모든 Phoenix 애플리케이션 데이터(트레이스, 데이터셋, 실험, 프롬프트, 주석, 사용자, 설정)는 데이터베이스에 있으므로 그 저장소를 암호화하는 것이 핵심입니다.

프로덕션 배포에는 Amazon RDS/Aurora, Google Cloud SQL, Azure Database for PostgreSQL 같은 관리형 PostgreSQL 서비스를 권장합니다. 이 서비스들은 저장 시 암호화를 기본으로 제공합니다. 인스턴스에서 저장소 암호화가 활성화되어 있고 백업과 스냅샷이 암호화되는지 확인하세요. 직접 관리하는 PostgreSQL에서는 데이터 디렉터리에 디스크 또는 볼륨 수준 암호화(예: LUKS, 암호화된 EBS 볼륨, 암호화된 Kubernetes 영구 볼륨)를 사용하세요.

데이터베이스 덤프, 스냅샷, 내보낸 데이터는 데이터베이스 자체만큼 민감하므로 암호화된 매체에 저장해야 합니다.

## 애플리케이션 수준 암호화

전송과 저장소 암호화에 더해, Phoenix는 민감한 값을 저장하기 전에 애플리케이션 계층에서 해시하거나 암호화하므로 데이터베이스에 직접 접근하더라도 평문으로 읽을 수 없습니다.

| 데이터 | 보호 방식 |
| :-------------------------------------------------- | :---------------------------------------------------------------------------------------------------- |
| 사용자 비밀번호 | PBKDF2-HMAC-SHA256으로 솔트를 넣어 해시합니다(사용자별 솔트). 평문으로 저장하지 않습니다 |
| API 키와 세션 토큰 | `PHOENIX_SECRET`으로 서명한 JWT로 발급합니다. 토큰 자체는 데이터베이스에 저장하지 않습니다 |
| AI 제공자 자격 증명(사용자 지정 제공자, 비밀) | PBKDF2를 통해 `PHOENIX_SECRET`에서 파생한 키를 사용해 Fernet(AES-128-CBC + HMAC-SHA256)으로 암호화합니다 |

이 모든 보호는 `PHOENIX_SECRET` 환경 변수를 기반으로 합니다. 이 값은 최소 32자 이상이고 숫자와 소문자를 각각 하나 이상 포함해야 합니다.

```bash
export PHOENIX_ENABLE_AUTH=true
export PHOENIX_SECRET=a-secret-of-at-least-32-characters-with-digits-1
```

!!! warning

    `PHOENIX_SECRET`은 마스터 키처럼 다루세요.

    - 길고 무작위인 값을 사용하고 비밀 관리자(예: Kubernetes Secrets, AWS Secrets Manager, HashiCorp Vault)에 저장하세요. 평문 설정이나 이미지에 두지 말고, 데이터베이스 백업과 함께 두지도 마세요.
    - `PHOENIX_SECRET`을 변경하면 기존 세션과 API 키가 무효화되고, 이전에 암호화한 자격 증명(예: 저장된 AI 제공자 API 키)을 복호화할 수 없게 됩니다. 교체한 뒤에는 다시 입력해야 합니다.

!!! note

    애플리케이션 수준 암호화는 데이터베이스 백업과 덤프의 노출로부터 보호합니다. 데이터베이스**와** `PHOENIX_SECRET`을 모두 얻은 공격자로부터는 보호하지 못합니다.

    `PHOENIX_SECRET`이 설정되어 있지 않으면 암호화 키가 모든 Phoenix 설치에서 동일하므로, 데이터베이스 사본을 가진 사람은 누구나 저장된 AI 제공자 자격 증명을 복호화할 수 있습니다. 데이터베이스 백업이나 덤프가 통제 범위를 벗어날 수 있다면 `PHOENIX_SECRET`을 설정하세요. 이 경우에 해당하면 Settings → Secrets에서 관리자에게 경고합니다.

관련 강화 지침은 [네트워크 보안](../security/network-security.md), [인증](../features/authentication.md), [접근 제어(RBAC)](../../settings/access-control-rbac.md)를 참고하세요.
