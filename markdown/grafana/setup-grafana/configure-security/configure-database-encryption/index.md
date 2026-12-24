<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/configure-database-encryption/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 데이터베이스 암호화 설정하기

Grafana 데이터베이스에는 데이터 소스를 쿼리하고, 알림을 보내고, Grafana 안에서 다른 기능을 수행하는 데 사용되는 시크릿이 들어 있습니다.

Grafana는 이러한 시크릿을 데이터베이스에 쓰기 전에 AES(Advanced Encryption Standard)라는 대칭 키 암호화 알고리즘으로 암호화합니다. 이 시크릿은 새 Grafana 인스턴스를 설정할 때 변경할 수 있는 [비밀 키](../../configure-grafana/index.md#secret_key)로 서명됩니다.

!!! note

    Grafana v9.0 이상은 기본적으로 [봉투 암호화](#envelope-encryption)를 사용합니다. 봉투 암호화는 암호화 과정에 간접 계층을 추가하며, 이로 인해 이전 버전의 Grafana에 [**암묵적인 호환성을 깨는 변경**](#implicit-breaking-change)이 생깁니다.

봉투 암호화를 사용하는 Grafana 인스턴스를 운영하는 방법에 대한 자세한 내용은 [운영 작업](#operational-work) 섹션을 참고하세요.

!!! note

    Grafana Enterprise에서는 기본값인 AES-CFB(Cipher FeedBack 모드) 대신 [AES-GCM(Galois/Counter Mode)으로 시크릿을 암호화](#changing-your-encryption-mode-to-aes-gcm)할 수도 있습니다.

## 봉투 암호화

!!! note

    Grafana v9.0부터는 [Grafana 설정](../../configure-grafana/index.md#feature_toggles)에 기능 토글 `disableEnvelopeEncryption`을 추가하여 봉투 암호화를 끌 수 있습니다.

Grafana는 모든 시크릿을 하나의 키로 암호화하는 대신 데이터 암호화 키(DEK)라고 하는 키 집합을 사용하여 암호화합니다. 이 데이터 암호화 키 자체는 하나의 키 암호화 키(KEK)로 암호화되며, KEK는
[Grafana 설정](../../configure-grafana/index.md#secret_key)의 `secret_key` 어트리뷰트를 통해 설정하거나 [키 관리 서비스(KMS)의 키로 데이터베이스를 암호화](#encrypting-your-database-with-a-key-from-a-key-management-service-kms)하여 설정합니다.

### 암묵적인 호환성을 깨는 변경

봉투 암호화는 Grafana 데이터베이스에 저장된 시크릿을 암호화하는 방식을 변경하므로 v9.0 이전의 Grafana 버전에 암묵적인 호환성을 깨는 변경을 가져옵니다. Grafana 관리자는 데이터베이스 암호화 측면에서 별도의 조치 없이 Grafana v9.0으로 업그레이드할 수 있습니다. 하지만 Grafana v9.0으로 업그레이드한 후 생성되거나 수정된 시크릿은 이전 버전에서 복호화할 수 없으므로, 업그레이드를 Grafana v8.5 이하로 롤백해야 하는 경우에는 매우 주의해야 합니다.

Grafana v8.5는 선택적 기능 토글 뒤에 봉투 암호화를 구현했습니다. Grafana v8.5로 다운그레이드해야 하는 Grafana 관리자는 해결 방법으로 [Grafana 설정](../../configure-grafana/index.md#feature_toggles)에 기능 토글 `envelopeEncryption`을 추가하여 봉투 암호화를 활성화할 수 있습니다.

## 운영 작업

데이터베이스 암호화 측면에서 Grafana 관리자는 다음을 수행할 수 있습니다.

- [**시크릿 다시 암호화**](#re-encrypt-secrets): 봉투 암호화와 새 데이터 키로 시크릿을 다시 암호화합니다.
- [**시크릿 롤백**](#roll-back-secrets): 봉투 암호화로 암호화된 시크릿을 복호화하고 레거시 암호화로 다시 암호화합니다.
- [**데이터 키 다시 암호화**](#re-encrypt-data-keys): 새 키 암호화 키와 KMS 통합으로 데이터 키를 다시 암호화합니다.
- [**데이터 키 순환**](#rotate-data-keys): 활성 데이터 키를 비활성화하고 암호화에 더 이상 사용하지 않으며 대신 새 키를 사용합니다.

### 시크릿 다시 암호화하기

다음과 같은 목적으로 시크릿을 다시 암호화할 수 있습니다.

- 이미 존재하는 시크릿의 암호화를 레거시 암호화에서 봉투 암호화로 옮깁니다.
- [데이터 키 순환](#rotate-data-keys) 후 시크릿을 다시 암호화합니다.

시크릿을 다시 암호화하려면 [Grafana CLI](../../../administration/cli.md)에서 `grafana cli admin secrets-migration re-encrypt` 명령을 실행하거나 Grafana [Admin API](../../../developer-resources/api-reference/http-api/api-legacy/admin.md#roll-back-secrets)의 `/encryption/reencrypt-secrets` 엔드포인트를 사용합니다. 두 번 이상 실행해도 안전하며, 유지 관리 모드에서 실행하는 것을 더 권장합니다.

### 시크릿 롤백하기

봉투 암호화로 암호화된 시크릿을 레거시 암호화로 롤백할 수 있습니다. 업그레이드에 실패한 후 v9.0 이전의 Grafana 버전으로 다운그레이드하려면 이 작업이 필요할 수 있습니다.

시크릿을 롤백하려면 [Grafana CLI](../../../administration/cli.md)에서 `grafana cli admin secrets-migration rollback` 명령을 실행하거나 Grafana [Admin API](../../../developer-resources/api-reference/http-api/api-legacy/admin.md#re-encrypt-secrets)의 `/encryption/rollback-secrets` 엔드포인트를 사용합니다. 두 번 이상 실행해도 안전하며, 유지 관리 모드에서 실행하는 것을 더 권장합니다.

### 데이터 키 다시 암호화하기

특정 키 암호화 키(KEK)로 암호화된 데이터 키를 다시 암호화할 수 있습니다. 이를 통해 기존 데이터 키를 새 KEK 버전으로 다시 암호화하거나 완전히 다른 KEK로 다시 암호화할 수 있습니다.

데이터 키를 다시 암호화하려면 [Grafana CLI](../../../administration/cli.md)에서 `grafana cli admin secrets-migration re-encrypt-data-keys` 명령을 실행하거나 Grafana [Admin API](../../../developer-resources/api-reference/http-api/api-legacy/admin.md#re-encrypt-data-encryption-keys)의 `/encryption/reencrypt-data-keys` 엔드포인트를 사용합니다. 두 번 이상 실행해도 안전하며, 유지 관리 모드에서 실행하는 것을 더 권장합니다.

### 데이터 키 순환하기

데이터 키를 순환하여 활성 데이터 키를 비활성화하고 암호화 작업에 더 이상 사용하지 않게 할 수 있습니다. 고가용성 설정에서는 순환된 모든 데이터 키가 암호화 작업에 더 이상 사용되지 않도록 데이터 키 캐시의 TTL(time-to-live)이 만료될 때까지 기다려야 할 수 있습니다.

암호화 작업을 위한 새 데이터 키는 필요할 때 생성됩니다.

!!! note

    데이터 키 순환은 시크릿을 암묵적으로 다시 암호화하지 **않습니다**. Grafana는 순환된 데이터 키로 암호화되어 있는 시크릿을
    복호화하는 데 그 키를 계속 사용합니다. 암호화와 복호화 모두에
    순환된 데이터 키를 완전히 사용하지 않으려면 [시크릿 다시 암호화](#re-encrypt-secrets)를 참고하세요.

데이터 키를 순환하려면 Grafana [Admin API](../../../developer-resources/api-reference/http-api/api-legacy/admin.md#rotate-data-encryption-keys)의 `/encryption/rotate-data-keys` 엔드포인트를 사용합니다. 두 번 이상 호출해도 안전하며, 유지 관리 모드에서 실행하는 것을 더 권장합니다.

## 키 관리 서비스(KMS)의 키로 데이터베이스 암호화하기

Grafana Enterprise를 사용하는 경우 키 관리 서비스(KMS) 공급자와 통합하고 Grafana의 암호화 운용 모드를 AES-CFB에서 AES-GCM으로 변경할 수 있습니다.

Grafana 데이터베이스에 저장된 시크릿을 KMS의 키로 암호화하도록 선택할 수 있습니다. KMS는 암호화 키를 만들고 관리하며 여러 서비스에서 그 사용을 제어하도록 설계된 안전한 중앙 스토리지입니다. KMS와 통합하면 Grafana는 암호화 키를 직접 저장하지 않습니다. 대신 KMS 자격 증명과 키의 식별자를 저장하고 이를 사용하여 데이터베이스를 암호화합니다.

Grafana는 다음 키 관리 서비스와 통합됩니다.

- [AWS KMS](encrypt-secrets-using-aws-kms/index.md)
- [Azure Key Vault](encrypt-secrets-using-azure-key-vault/index.md)
- [Google Cloud KMS](encrypt-secrets-using-google-cloud-kms/index.md)
- [Hashicorp Key Vault](encrypt-secrets-using-hashicorp-key-vault/index.md)

## 암호화 모드를 AES-GCM으로 변경하기

Grafana는 Cipher FeedBack 모드의 AES(AES-CFB)로 시크릿을 암호화합니다. 회사의 보안 요구 사항을 충족하거나 다른 서비스와의 일관성을 유지하기 위해 대신 Galois/Counter Mode의 AES(AES-GCM)를 사용하는 것을 선호할 수 있습니다.

암호화 모드를 변경하려면 Grafana 설정 파일의 `[security.encryption]` 섹션에서 `algorithm` 값을 업데이트합니다. 자세한 내용은 [Enterprise 설정](../../configure-grafana/enterprise-configuration/index.md#securityencryption)을 참고하세요.
