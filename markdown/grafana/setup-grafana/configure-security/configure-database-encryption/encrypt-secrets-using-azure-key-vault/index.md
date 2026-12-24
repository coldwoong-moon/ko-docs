<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/configure-database-encryption/encrypt-secrets-using-azure-key-vault/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Azure Key Vault로 데이터베이스 시크릿 암호화하기

Azure Key Vault의 암호화 키를 사용하여 Grafana 데이터베이스의 시크릿을 암호화할 수 있습니다.

**사전 요구 사항:**

- Key Vault 키를 보고 만들 수 있으며 그 키에 접근할 프로그래밍 방식 자격 증명을 만들 수 있는 권한이 있는 Azure 계정
- Grafana [설정](../../../configure-grafana/index.md#configuration-file-location) 파일에 대한 접근 권한

1. [볼트를 만듭니다](https://docs.microsoft.com/en-us/azure/key-vault/general/quick-create-portal#create-a-vault).

2. **Key Vault**에서 원하는 이름으로 키를 만듭니다. 유형은 **RSA**, 크기는 `2048`로 하고 암호화 및 복호화 권한을 부여합니다.

3. [애플리케이션을 등록하고](https://docs.microsoft.com/en-us/azure/active-directory/develop/quickstart-register-app#register-an-application) 클라이언트 시크릿을 생성합니다.

4. 만든 키 볼트에 [Key Vault 접근 정책을 할당합니다](https://docs.microsoft.com/en-us/azure/key-vault/general/assign-access-policy?tabs=azure-portal).

5. Key Permissions 섹션에서 암호화 및 복호화 권한을 설정하고 **Save**를 클릭합니다.

6. Grafana 안에서 봉투 암호화를 켭니다.

7. Azure Key Vault 세부 정보를 Grafana 설정 파일에 추가합니다. 운영 체제에 따라 다르지만 보통 이름은 `grafana.ini`입니다.
    <br><br>a. 설정 파일에 `[security.encryption.azurekv.<KEY-NAME>]` 형식의 이름으로 새 섹션을 추가합니다. 여기서 `<KEY-NAME>`은 다른 공급자 키 사이에서 이 키를 고유하게 식별하는 임의의 이름입니다.
    <br><br>b. 섹션을 다음 값으로 채웁니다.
    <br>
    - `tenant_id`: 등록한 애플리케이션의 **Directory ID**(테넌트).
    - `client_id`: 등록한 애플리케이션의 **Application ID**(클라이언트).
    - `client_secret`: 앱에서 생성한 시크릿의 VALUE. (Secret ID를 사용하지 마세요.)
    - `key_id`: 키 볼트에서 만든 키 이름.
    - `vault_uri`: 키 볼트의 URL.

    `grafana.ini` 파일의 Azure Key Vault 공급자 섹션 예는 다음과 같습니다.

    ```
    # Azure Key Vault provider setup
    ;[security.encryption.azurekv.example-encryption-key]
    # Azure Application directory ID (tenant)
    tenant_id = 1234abcd-12ab-34cd-56ef-1234567890ab
    # Azure Application application ID (client).
    client_id = 1356dfgh-12ab-34cd-56ef-3322114455cc
    # Azure Application client secret.
    client_secret = FbE4X~4Jq45ERKxx823Aheb9plBjQqHHe81Sc
    # Azure Key Vault key name.
    key_id = mysecretkey
    # Azure Key Vault uri.
    vault_uri = https://my-vault-name.vault.azure.net
    ```

8. `grafana.ini` 설정 파일의 `[security]` 섹션을 새로 만든 암호화 공급자 키로 업데이트합니다.

    ```
    [security]
    # previous encryption key, used for legacy alerts, decrypting existing secrets or used as default provider when external providers are not configured
    secret_key = AaaaAaaa
    # encryption provider key in the format <PROVIDER>.<KEY-NAME>
    encryption_provider = azurekv.example-encryption-key
    # list of configured key providers, space separated
    available_encryption_providers =  azurekv.example-encryption-key
    ```

9. [Grafana를 다시 시작합니다](../../../start-restart-grafana.md).

10. (선택 사항) 명령줄에서 Grafana Enterprise의 루트 디렉터리로 이동하여 다음 명령으로 Grafana 데이터베이스 안의 모든 시크릿을 새 키로 다시 암호화합니다.

    `grafana cli admin secrets-migration re-encrypt`

    기존 시크릿을 다시 암호화하지 않으면 이전 암호화 키로 암호화된 상태로 남습니다. 사용자는 여전히 해당 시크릿에 접근할 수 있습니다.

    **> 참고:** 데이터베이스에 있는 시크릿(데이터 소스 등)의 수에 따라 이 과정을 완료하는 데 몇 분이 걸릴 수 있습니다. 이 과정이 실행되는 동안 사용자에게 오류가 발생할 수 있으며 알림이 전송되지 않을 수 있습니다.

    **> 참고:** 데이터 소스나 대시보드를 만들기 전에 Grafana를 처음 설정하면서 이 암호화 키를 업데이트하는 경우에는 Grafana에 마이그레이션할 시크릿이 없으므로 이 단계가 필요하지 않습니다.
