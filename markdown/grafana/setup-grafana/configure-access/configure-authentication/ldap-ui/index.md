<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/ldap-ui/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 사용자 인터페이스로 LDAP 인증 설정하기

이 페이지에서는 Grafana 사용자 인터페이스를 사용하여 Grafana에서 LDAP 인증을 설정하는 방법을 설명합니다. 설정 파일을 사용한 LDAP 인증 설정에 대한 자세한 내용은 [LDAP 인증](../ldap/index.md)을 참고하세요.

Grafana 사용자 인터페이스로 LDAP 인증을 설정하면 다음과 같은 이점이 있습니다.

- 설정 파일을 직접 편집할 필요가 없습니다.
- LDAP 서버와의 연결을 빠르게 테스트할 수 있습니다.
- 변경한 후 Grafana를 다시 시작할 필요가 없습니다.

!!! note

    Grafana 사용자 인터페이스(UI)를 통해 변경한 설정은 Grafana 설정 파일이나 환경 변수로 지정한 설정보다 우선합니다. UI에서 설정을 수정하면 환경 변수로 지정하거나 설정 파일에 정의한 해당 설정을 재정의합니다.

## 시작하기 전에

이 지침을 따르려면 다음이 필요합니다.

- LDAP 인증과 그 작동 방식에 대한 지식.
- Grafana 인스턴스 v11.3.0 이상.
- `settings:auth.ldap:*` 범위의 `settings:read` 및 `settings:write` 권한.
- 활성화된 `ssoSettingsLDAP` 기능 토글.

## LDAP 인증 설정 단계

Grafana에 로그인하고 **Administration > Authentication > LDAP**로 이동합니다.

### 1. 필수 필드 작성하기

필수 필드 옆에는 별표(**\***)가 있습니다. 다음 필드를 작성합니다.

1. **Server host**: LDAP 서버의 호스트 이름 또는 IP 주소입니다.
1. **Search filter**: LDAP 검색 필터는 디렉터리 안의 항목을 찾습니다.
1. **Search base DNS**: 검색할 기본 DN의 목록입니다.

### 2. 선택 필드 작성하기

필요에 따라 선택 필드를 작성합니다.

1. **Bind DN**: 바인드할 사용자의 고유 이름(DN)입니다.
1. **Bind password**: 서버의 비밀번호입니다.

### 3. 고급 설정

**Advanced settings** 섹션에서 **Edit** 버튼을 클릭하여 다음 설정을 구성합니다.

#### 1. 기타 설정

LDAP 인증을 위한 보완 설정입니다.

1. **Allow sign-up**: 새 사용자가 로그인할 때 등록할 수 있도록 허용합니다.
1. **Port**: LDAP 서버의 포트 번호입니다. 기본값은 389입니다.
1. **Timeout**: LDAP 서버의 응답을 기다리는 시간(초)입니다.

#### 2. 어트리뷰트

LDAP 사용자 어설션을 Grafana 사용자 어트리뷰트에 매핑하는 데 사용되는 어트리뷰트입니다.

1. **Name**: Grafana 사용자의 이름에 매핑할 어설션 어트리뷰트의 이름입니다.
1. **Surname**: Grafana 사용자의 성에 매핑할 어설션 어트리뷰트의 이름입니다.
1. **Username**: Grafana 사용자의 사용자 이름에 매핑할 어설션 어트리뷰트의 이름입니다.
1. **Member Of**: Grafana 사용자의 멤버십에 매핑할 어설션 어트리뷰트의 이름입니다.
1. **Email**: Grafana 사용자의 이메일에 매핑할 어설션 어트리뷰트의 이름입니다.

#### 3. 그룹 매핑

LDAP 그룹을 Grafana 역할에 매핑합니다.

1. **Skip organization role sync**: 이 옵션은 조직 역할의 동기화를 피합니다. 역할을 직접 관리하려는 경우에 유용합니다.
1. **Group search filter**: LDAP 검색 필터는 디렉터리 안의 그룹을 찾습니다.
1. **Group search base DNS**: 일치하는 그룹의 위치를 지정하는 기본 DN의 목록입니다.
1. **Group name attribute**: 그룹 항목 안의 사용자를 식별합니다.
1. **Manage group mappings**:

    그룹 매핑을 관리할 때 다음 필드를 사용할 수 있습니다. 새 그룹 매핑을 추가하려면 **Add group mapping** 버튼을 클릭합니다.

    1. **Add a group DN mapping**: ID 토큰을 추출하는 데 사용되는 키의 이름입니다.
    1. **Add an organization role mapping**: 이 그룹에 매핑할 기본 역할을 선택합니다.
    1. **Add the organization ID membership mapping**: 그룹을 조직 ID에 매핑합니다.
    1. **Define Grafana Admin membership**: 그룹에 Grafana 관리자 권한을 활성화합니다.

#### 4. 추가 보안 설정

LDAP 인증을 위한 추가 보안 설정 옵션입니다.

1. **Enable SSL**: 이 옵션은 LDAP 서버에 연결할 때 SSL을 활성화합니다.
1. **Start TLS**: StartTLS를 사용하여 LDAP 서버와의 연결을 보호합니다.
1. **Min TLS version**: 사용할 최소 TLS 버전을 선택합니다. TLS1.2 또는 TLS1.3입니다.
1. **TLS ciphers**: 연결에 사용할 암호를 나열합니다. 전체 암호 목록은 [Cipher Go 라이브러리](https://go.dev/src/crypto/tls/cipher_suites.go)를 참고하세요.
1. **Encryption key and certificate provision specification**:
    이 섹션에서는 LDAP 서버의 키와 인증서를 지정할 수 있습니다. 키와 인증서는 **base-64** 인코딩 또는 **파일 경로**의 두 가지 방법으로 제공할 수 있습니다.
    1. **Base-64 encoded certificate**:
        이 섹션에서 사용하는 모든 값은 base-64로 인코딩되어야 합니다.
        1. **Root CA certificate content**: 루트 CA 인증서의 목록입니다.
        1. **Client certificate content**: 클라이언트 인증서 내용입니다.
        1. **Client key content**: 클라이언트 키 내용입니다.
    1. **Path to files**:
        파일 시스템에서 키 파일과 인증서 파일의 경로입니다.
        1. **Root CA certificate path**: 루트 CA 인증서의 경로입니다.
        1. **Client certificate path**: 클라이언트 인증서의 경로입니다.
        1. **Client key path**: 클라이언트 키의 경로입니다.

### 4. 설정 유지하기

LDAP 설정을 마치면 **Save**를 클릭하여 설정을 유지합니다.

UI를 통해 변경한 내용을 모두 삭제하고 설정 파일의 설정으로 되돌리려면 점 세 개 메뉴 아이콘을 클릭하고 **Reset to default values**를 클릭합니다.
