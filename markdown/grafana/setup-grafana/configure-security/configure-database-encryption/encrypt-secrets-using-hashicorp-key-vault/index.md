<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/configure-database-encryption/encrypt-secrets-using-hashicorp-key-vault/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Hashicorp Vault로 데이터베이스 시크릿 암호화하기

Hashicorp Vault의 암호화 키를 사용하여 Grafana 데이터베이스의 시크릿을 암호화할 수 있습니다.

**사전 요구 사항:**

- 시크릿 엔진을 활성화하고 토큰을 발급하기 위해 Hashicorp Vault를 관리할 수 있는 권한.
- Grafana [설정](../../../configure-grafana/index.md#configuration-file-location) 파일에 대한 접근 권한

1. Hashicorp Vault에서 [transit 시크릿 엔진을 활성화합니다](https://www.vaultproject.io/docs/secrets/transit#setup).

2. [이름이 있는 암호화 키를 만듭니다](https://www.vaultproject.io/docs/secrets/transit#setup).

3. [주기적 서비스 토큰을 만듭니다](https://learn.hashicorp.com/tutorials/vault/tokens#periodic-service-tokens).

4. Grafana 안에서 봉투 암호화를 켭니다.

5. Hashicorp Vault 세부 정보를 Grafana 설정 파일에 추가합니다. 운영 체제에 따라 다르지만 보통 이름은 `grafana.ini`입니다.
    <br><br>a. 설정 파일에 `[security.encryption.hashicorpvault.<KEY-NAME>]` 형식의 이름으로 새 섹션을 추가합니다. 여기서 `<KEY-NAME>`은 다른 공급자 키 사이에서 이 키를 고유하게 식별하는 임의의 이름입니다.
    <br><br>b. 섹션을 다음 값으로 채웁니다.
    <br>
    - `token`: Hashicorp Vault 안에서 인증하는 데 사용되는 주기적 서비스 토큰.
    - `url`: Hashicorp Vault 서버의 URL.
    - `transit_engine_path`: transit 엔진의 마운트 지점.
    - `key_ring`: 암호화 키의 이름.
    - `token_renewal_interval`: 토큰을 갱신하는 빈도를 지정합니다. 주기적 서비스 토큰의 `period` 값보다 작아야 합니다.

    `grafana.ini` 파일의 Hashicorp Vault 공급자 섹션 예는 다음과 같습니다.

    ```
    # Example of Hashicorp Vault provider setup
    ;[security.encryption.hashicorpvault.example-encryption-key]
    # Token used to authenticate within Vault. We suggest to use periodic tokens: more on token types https://www.vaultproject.io/docs/concepts/tokens#service-tokens
    ;token =
    # Location of the Hashicorp Vault server
    ;url = http://localhost:8200
    # Mount point of the transit secret engine
    ;transit_engine_path = transit
    # Key ring name
    ;key_ring = grafana-encryption-key
    # Specifies how often to check if a token needs to be renewed, should be less than a token's period value
    token_renewal_interval = 5m
    ```

6. `grafana.ini` 설정 파일의 `[security]` 섹션을 새로 만든 암호화 공급자 키로 업데이트합니다.

    ```
    [security]
    # previous encryption key, used for legacy alerts, decrypting existing secrets or used as default provider when external providers are not configured
    secret_key = AaaaAaaa
    # encryption provider key in the format <PROVIDER>.<KEY-NAME>
    encryption_provider = hashicorpvault.example-encryption-key
    # list of configured key providers, space separated
    available_encryption_providers = hashicorpvault.example-encryption-key
    ```

7. [Grafana를 다시 시작합니다](../../../start-restart-grafana.md).

8. (선택 사항) 명령줄에서 Grafana Enterprise의 루트 디렉터리로 이동하여 다음 명령으로 Grafana 데이터베이스 안의 모든 시크릿을 새 키로 다시 암호화합니다.

    `grafana cli admin secrets-migration re-encrypt`

    기존 시크릿을 다시 암호화하지 않으면 이전 암호화 키로 암호화된 상태로 남습니다. 사용자는 여전히 해당 시크릿에 접근할 수 있습니다.

    **> 참고:** 데이터베이스에 있는 시크릿(데이터 소스 등)의 수에 따라 이 과정을 완료하는 데 몇 분이 걸릴 수 있습니다. 이 과정이 실행되는 동안 사용자에게 오류가 발생할 수 있으며 알림이 전송되지 않을 수 있습니다.

    **> 참고:** 데이터 소스나 대시보드를 만들기 전에 Grafana를 처음 설정하면서 이 암호화 키를 업데이트하는 경우에는 Grafana에 마이그레이션할 시크릿이 없으므로 이 단계가 필요하지 않습니다.
