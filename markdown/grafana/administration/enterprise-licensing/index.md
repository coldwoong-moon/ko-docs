<!-- 원문: https://grafana.com/docs/grafana/latest/administration/enterprise-licensing/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana Enterprise 라이선스

Grafana Enterprise 고객이 되면 엔터프라이즈 데이터 소스 플러그인, 보고, 역할 기반 접근 제어를 포함한 Grafana의 프리미엄 관측 가능성 기능을 사용할 수 있습니다. 이러한 [Grafana Enterprise의 향상된 기능](../../introduction/grafana-enterprise.md)을 사용하려면 Grafana Enterprise 라이선스를 구매하고 활성화해야 합니다.

Grafana Labs에서 직접 라이선스를 구매하려면 [Grafana Labs 담당자에게 문의](https://grafana.com/contact?about=grafana-enterprise)하세요. Grafana Labs에서 구매한 Enterprise 라이선스를 활성화하려면 [Enterprise 라이선스 활성화하기](#activate-an-enterprise-license)를 참고하세요.

AWS Marketplace를 통해 Grafana Enterprise 라이선스를 구매할 수도 있습니다. AWS를 통해 구매한 라이선스를 활성화하는 방법에 대해 자세히 알아보려면 [AWS Marketplace에서 구매한 Grafana Enterprise 라이선스 활성화하기](activate-aws-marketplace-license/index.md)를 참고하세요.

- [AWS Marketplace에서 구매한 Grafana Enterprise 라이선스 활성화하기](activate-aws-marketplace-license/index.md)

## Enterprise 라이선스 활성화하기

Grafana Enterprise 라이선스를 활성화하려면 다음 단계를 따르세요.

### 1단계. 라이선스 파일 다운로드하기

Grafana Enterprise 라이선스를 다운로드하려면 다음과 같이 합니다.

1. [Grafana Cloud](https://grafana.com/) 계정에 로그인합니다.
1. **My Account**로 이동하여 페이지 왼쪽 상단의 드롭다운 메뉴에서 조직을 선택합니다. 각 조직의 Overview 페이지에는 Grafana Enterprise 라이선스 섹션이 있습니다. 라이선스 옆의 **Details**를 클릭합니다.
1. 라이선스에 "License not configured"가 표시되거나 URL이 "-"로 나열되어 있으면 세부 정보를 업데이트해야 합니다. 이 작업에는 Admin 역할이 필요합니다.
    1. License Details 옆의 **Update**를 클릭합니다. ***Update** 버튼이 보이지 않으면 Grafana 계정 팀에 문의하세요.*
    1. URL을 입력합니다. URL은 Grafana Enterprise 인스턴스에 실제로 적용되는 [`root_url`](../../setup-grafana/configure-grafana/index.md#root_url) 설정(끝의 슬래시 포함)과 일치해야 합니다. 노드 호스트 이름이 아니라 사용자가 프런트엔드에 접근하기 위해 브라우저에 입력하는 URL이어야 합니다. URL은 "https://"로 시작해야 하며 `localhost`이거나 와일드카드를 포함할 수 없습니다.
    1. (선택 사항) 라이선스 이름을 편집합니다. 이 이름은 표시 목적으로만 사용됩니다.
    1. **Save**를 클릭합니다.
1. 라이선스 세부 정보 페이지 하단에서 **Download token**을 선택하여 라이선스가 포함된 `license.jwt` 파일을 다운로드합니다.

### 2단계. Grafana 인스턴스에 라이선스 추가하기

엔터프라이즈 기능을 사용하려면 Grafana Enterprise 빌드를 설치해야 하며, [다운로드](https://grafana.com/grafana/download?edition=enterprise)할 수 있습니다.

!!! note

    이미 Grafana OSS를 사용하고 있다면 같은 버전의 Grafana Enterprise로 교체할 수 있습니다.
    계속하기 전에 설정과 데이터베이스를 백업했는지 확인하세요.
    자세한 내용은 [Grafana 백업하기](../back-up-grafana/index.md)를 참고하세요.

Grafana 인스턴스에 라이선스를 추가하는 방법은 여러 가지입니다.

#### Grafana 서버 관리자 페이지를 통해 라이선스 파일 업로드하기

Grafana Enterprise의 단일 인스턴스 설치에 권장되는 옵션입니다.

1. Grafana 서버 관리자로 로그인합니다.
1. 측면 탐색 메뉴에서 **Administration > General > Stats and license**를 클릭합니다.
1. **Upload a new token**을 클릭합니다.
1. 라이선스 파일을 선택하고 업로드합니다.

#### `license.jwt` 파일을 Grafana의 데이터 디렉터리에 넣기

Linux 시스템에서 데이터 디렉터리는 일반적으로 `/var/lib/grafana`에 있습니다.

grafana.ini 설정을 사용하여 라이선스 파일의 사용자 지정 위치를 설정할 수도 있습니다.

```bash
[enterprise]
license_path = /company/secrets/license.jwt
```

이 설정은 환경 변수로도 지정할 수 있으며, Docker로 Grafana를 실행하고 라이선스 파일을 넣어 둔 사용자 지정 볼륨이 있는 경우에 유용합니다. 이 경우 환경 변수 `GF_ENTERPRISE_LICENSE_PATH`가 라이선스 파일의 위치를 가리키도록 설정하세요.

#### 라이선스 파일의 내용을 설정 옵션으로 지정하기

`license.jwt`의 내용을 grafana.ini 설정 파일에 붙여넣어
라이선스를 추가할 수 있습니다.

```bash
[enterprise]
license_text = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0aGlzIjoiaXMiLCJub3QiOiJhIiwidmFsaWQiOiJsaWNlbnNlIn0.bxDzxIoJlYMwiEYKYT_l2s42z0Y30tY-6KKoyz9RuLE
```

이 옵션은 `GF_ENTERPRISE_LICENSE_TEXT` 환경 변수를 사용하여
설정할 수 있습니다.

### 3단계. 라이선스 파일의 루트 URL이 root_url 설정 옵션과 일치하는지 확인하기

설정에서 [`root_url`](../../setup-grafana/configure-grafana/index.md#root_url)을 업데이트하세요. 노드 호스트 이름이 아니라 사용자가 프런트엔드에 접근하기 위해 브라우저에 입력하는 URL이어야 합니다.

시작 시 유효성 검사의 일부로 Grafana가 라이선스 URL을 설정의 [`root_url`](../../setup-grafana/configure-grafana/index.md#root_url)과 비교하므로 이 단계가 중요합니다.

설정 파일에서는 다음과 같습니다.

```
[server]
root_url = https://grafana.example.com/
```

또는 환경 변수를 사용합니다.

```
GF_SERVER_ROOT_URL=https://grafana.example.com/
```

### 4단계. Grafana 다시 시작하기

Grafana Enterprise 설치를 완료하려면 Grafana를 다시 시작하여 모든 Grafana Enterprise 기능을 활성화하세요. 자세한 내용은 [Grafana 다시 시작하기](../../setup-grafana/start-restart-grafana.md)를 참고하세요.

## 라이선스 만료

라이선스가 만료되어도 Grafana의 대부분은 정상적으로 계속 작동합니다. 일부 엔터프라이즈 기능은 중지되거나 축소된 기능으로 실행되며, Grafana는 만료된 라이선스로 실행 중임을 사용자에게 알리는 배너를 표시합니다. 전체 기능을 복원하려면 Grafana 관리자가 새 라이선스 파일을 업로드해야 합니다.

> 가능한 한 빨리 라이선스를 교체하세요. 만료된 라이선스로 Grafana Enterprise를 실행하는 것은 지원되지 않으며 예기치 않은 결과를 초래할 수 있습니다.

### 라이선스 업데이트하기

1. 현재 `license.jwt` 파일을 찾습니다. 표준 설치에서는 Grafana 데이터 디렉터리 안에 저장되며, 일반적인 Linux 설치에서는 `/var/lib/grafana/data`에 있습니다. 이 위치는 ini 파일의 [설정](../../setup-grafana/configure-grafana/index.md)에서 재정의되었을 수 있습니다.

    ```ini
    [enterprise]
    license_path = /path/to/your/license.jwt
    ```

    설정 파일의 위치도 `GF_ENTERPRISE_LICENSE_PATH` 환경 변수로 재정의되었을 수 있습니다.

2. [Grafana Cloud 계정](https://grafana.com/login)에 로그인하고 페이지 상단의 드롭다운에서 올바른 조직에 있는지 확인합니다.
3. 왼쪽 메뉴 모음의 **Grafana Enterprise** 섹션 아래에서 licenses를 선택하고 Grafana를 실행하는 데 사용할 현재 유효한 라이선스를 다운로드합니다. Grafana.com에서 유효한 라이선스가 보이지 않으면 Grafana Labs의 계정 관리자에게 문의하여 구독을 갱신하세요.
4. 현재 `license.jwt` 파일을 방금 다운로드한 파일로 교체합니다.
5. [Grafana를 다시 시작합니다](../../setup-grafana/start-restart-grafana.md).

### 라이선스가 만료되는 경우

Grafana Enterprise 라이선스가 만료되면 기능 동작이 다음과 같이 변경됩니다.

#### 데이터 소스 권한

현재 데이터 소스 권한은 예상대로 계속 작동하지만, 라이선스를 갱신할 때까지 새 데이터 소스 권한을 추가할 수 없습니다.

#### LDAP 인증

- LDAP 동기화는 만료된 라이선스의 영향을 받지 않습니다.
- 팀 동기화 디버깅을 사용할 수 없습니다.

#### SAML 인증

SAML 인증은 만료된 라이선스의 영향을 받지 않습니다.

#### 역할 기반 접근 제어(RBAC)

- 사용자 지정 역할을 만들고 업데이트하고 삭제할 수 없습니다.
- 사용자 지정 역할의 권한을 수정할 수 없습니다.

#### 보고

- 새 보고서를 설정하거나 미리보기를 생성할 수 없습니다.
- 기존 보고서는 계속 전송됩니다.

#### Enterprise 플러그인

Enterprise 플러그인이 작동을 멈출 수 있습니다.

#### 사용자 지정 브랜딩

사용자 지정 브랜딩 기능이 꺼지므로 모든 사용자 지정 브랜딩 옵션이 효과가 없습니다.

#### 사용 현황 인사이트

라이선스가 만료된 지 7일이 넘으면 사용 현황 인사이트 로그를 Loki로 내보내는 기능이 꺼집니다.

다른 모든 사용 현황 인사이트 기능은 라이선스가 만료되는 즉시 꺼지므로 대시보드 사용 현황과 접속 표시기를 볼 수 없고 향상된 검색을 사용할 수 없습니다. Grafana는 계속 사용 현황 데이터를 수집하며, 라이선스를 업데이트하면 바로 해당 데이터에 접근할 수 있습니다.

#### Vault 통합

Vault 통합은 만료된 라이선스의 영향을 받지 않습니다.

#### 감사

감사는 만료된 라이선스의 영향을 받지 않습니다.

#### 라이선스 제한 사항

동시 세션 제한은 만료 날짜 이후 7일 동안 활성 상태로 유지되고 그 뒤에는 꺼집니다.

활성 사용자 제한은 즉시 꺼집니다.

#### 런타임 설정 업데이트

런타임 설정 업데이트는 만료된 라이선스의 영향을 받지 않습니다.

#### 이메일 공유

외부 사용자는 더 이상 이메일로 공유된 대시보드에 접근할 수 없습니다.
이러한 대시보드는 이제 비공개이지만, 원하면 공개하여 모든 사람이 접근할 수 있게 할 수 있습니다.

Grafana는 공유 설정을 유지하며 라이선스를 업데이트하면 복원합니다.

## Grafana Enterprise 라이선스 제한 사항

Grafana Enterprise 고객이 되면 Grafana Enterprise의 사용을 규정하는 라이선스를 받습니다.

### 활성 사용자 제한

Grafana 라이선스에는 최대 활성 사용자 수가 포함되어 있습니다.

- *활성 사용자*는 최근 30일 이내에 Grafana에 로그인한 사용자입니다. 이는 매일 업데이트되는 이동 기간입니다.
- 최대 활성 사용자 수에 도달하면 현재 활성 사용자(지난 30일 동안 로그인한 사용자)만 로그인할 수 있습니다. 새 사용자나 이전에 비활성이었던 사용자가 로그인하려고 하면 Grafana가 라이선스 제한에 도달했음을 나타내는 오류 메시지가 표시됩니다.
- 사용자의 역할, 사용자가 보거나 편집할 수 있는 대시보드 수, 접근할 수 있는 조직 수는 활성 사용자 수에 영향을 주지 않습니다.
- Grafana가 활성 사용자 제한에 도달하면 관리자에게 라이선스 제한 배너가 나타납니다. 편집자와 뷰어에게는 배너가 표시되지 않습니다.

#### 활성 사용자 수 확인하기

활성 사용자 수를 확인하려면 다음과 같이 합니다.

1. System Administrator로 Grafana Enterprise에 로그인합니다.

1. 측면 탐색 메뉴에서 **Administration**을 클릭합니다.

1. **General**을 클릭합니다.

1. **Stats and license**를 클릭합니다.

1. **Utilization** 패널에서 사용량 수치를 검토합니다.

#### 프로덕션 인스턴스 간 사용자 할당

프로덕션 인스턴스가 여러 개인 경우 라이선스 사용자는 공유 풀을 구성합니다. 각 인스턴스에서 전체 사용자 수를 받는 것이 아니라 총 사용자 수를 프로덕션 인스턴스 간에 나눕니다.

예를 들어 계약에 프로덕션 인스턴스 3개와 총 사용자 180명이 포함되어 있으면 인스턴스당 사용자 60명을 할당하거나, 한 인스턴스에 100명, 나머지 2개에 각각 40명을 할당할 수 있습니다. 각 인스턴스마다 활성 사용자 180명에 대한 라이선스가 부여되는 것은 아닙니다.

- 사용자는 활성 상태인 각 프로덕션 인스턴스에서 별도로 계산됩니다. 같은 사용자가 프로덕션 인스턴스 2개에 로그인하면 각 인스턴스에서 한 번씩 계산되어 총 할당량에서 사용자 2명을 소비합니다.
- 인스턴스 간 사용자 할당 방식을 변경하려면 [라이선스 변경 요청하기](#request-a-change-to-your-license)를 참고하세요.

#### 개발 및 테스트 인스턴스

각 프로덕션 인스턴스에는 짝을 이루는 개발 인스턴스와 테스트 인스턴스가 포함됩니다. 개발 및 테스트 인스턴스는 짝을 이루는 프로덕션 인스턴스와 같은 사용자 수를 받습니다.

예를 들어 각각 사용자 60명이 할당된 프로덕션 인스턴스가 3개 있으면, 각 프로덕션 인스턴스와 짝을 이루는 개발 및 테스트 인스턴스도 사용자 60명을 받습니다.

### 계층형 라이선스(사용 중단)

계층형 라이선스는 대시보드 뷰어와, 대시보드 편집자 및 관리자를 각각 자체 사용자 제한이 있는 두 가지 별개의 사용자 유형으로 정의합니다.

Grafana는 Grafana 인스턴스의 활성 사용자 *총* 수만 계산하고 적용합니다. 예를 들어 활성 사용자 150명을 구매하면 관리자 20명, 편집자 70명, 뷰어 60명을 둘 수도 있고 관리자 150명을 둘 수도 있습니다. 특정 수의 관리자나 편집자와 일정 수의 뷰어를 부여하는 라이선스를 사용하더라도 Grafana는 총 활성 사용자 수를 적용합니다. 이는 이전보다 더 허용적인 정책으로, 사용자의 역할을 유연하게 변경할 수 있게 합니다.

Grafana Enterprise 9.0 이전 버전을 실행하는 경우 현재 버전의 라이선스 적용에 대해 자세히 알아보려면 해당 버전의 문서를 참고하세요.

### 추가 라이선스 제한 사항

라이선스는 다음 규칙의 적용을 받습니다.

**라이선스 만료 날짜:** 라이선스에는 라이선스가 비활성화되는 날짜인 만료 날짜가 포함되어 있습니다.

라이선스 만료 날짜가 다가오면 Grafana에 갱신을 권장하는 배너가 표시됩니다. 라이선스를 갱신하는 방법과 라이선스가 만료되면 Grafana에서 어떤 일이 일어나는지 알아보려면 [라이선스 만료](#license-expiration)를 참고하세요.

**라이선스 토큰 만료:** Grafana Enterprise에는 유효한 토큰이 필요하며, 이 토큰은 자동으로 갱신됩니다.

라이선스 토큰은 라이선스를 활성화하는 디지털 키입니다. 기본적으로 라이선스 토큰은 Grafana API를 호출하여 24시간마다 갱신됩니다. 수명이 짧은 라이선스 토큰을 사용하면 라이선스 준수 여부를 더 자주 검증하고, 사용자를 추가하거나 침해된 라이선스를 무효화하는 등 라이선스를 더 자주 업데이트할 수 있습니다.

라이선스 토큰의 세부 정보를 보려면 Server Administrator로 Grafana Enterprise에 로그인하고 **Administration** > **General** > **Statistics and licensing**으로 이동하세요. 토큰 세부 정보는 License Details 아래의 Token 섹션에 있습니다.

라이선스 토큰을 갱신하려면 인터넷에 접근할 수 있어야 하고 `auto_refresh_license` [설정](../../setup-grafana/configure-grafana/enterprise-configuration/index.md#auto_refresh_license)이 `true`로 설정되어 있어야 합니다. Grafana Enterprise 인스턴스를 인터넷에 연결할 수 없으면 토큰 갱신과 라이선스 감사에 대한 추가 옵션을 Grafana Labs 계정 팀에 문의하세요.

**Grafana 라이선스 URL:** 라이선스는 루트 URL이 다른 Grafana 인스턴스에서 작동하지 않습니다.

라이선스 URL은 Grafana 인스턴스의 전체 URL입니다. 예를 들면 `https://grafana.your-company.com/`입니다. 이 URL은 [root_url](../../setup-grafana/configure-grafana/index.md#root_url) 설정에 정의됩니다.

**동시 세션 제한**: Grafana Enterprise 7.5부터 사용자는 Grafana의 동시 세션을 최대 세 개까지 시작할 수 있습니다.

사용자가 새 기기, 다른 브라우저 또는 시크릿 창에서 Grafana에 로그인하면 시스템이 세션을 만듭니다. 사용자가 같은 브라우저의 다른 탭이나 창에서 Grafana에 로그인하면 세션이 하나만 사용됩니다.

사용자가 세션 제한에 도달하면 네 번째 연결은 성공하고 가장 오래 비활성 상태였던 세션이 로그아웃됩니다.

### 라이선스 변경 요청하기

Grafana의 라이선스 사용자 수를 늘리거나, 라이선스를 연장하거나, 라이선스 URL을 변경하려면 [Grafana 지원팀](https://grafana.com/profile/org#support) 또는 Grafana Labs 계정 팀에 문의하세요. 라이선스를 업데이트해 드리며, 업데이트된 라이선스는 Grafana 안에서 활성화할 수 있습니다.

라이선스가 업데이트된 뒤 활성화하는 방법에 대한 지침은 [Enterprise 라이선스 활성화하기](#activate-an-enterprise-license)를 참고하세요.

## 사용량 기반 청구

표준 Grafana Enterprise 라이선스에는 사용할 수 있는 일정한 수의 시트가 포함되어 있으며, 라이선스보다 많은 사용자가 Grafana에 로그인하지 못하게 합니다. 예측 가능한 청구서를 선호한다면 적합한 방식입니다. 하지만 시간에 따라 사용 패턴이 고르지 않을 것으로 예상되거나 용량 제약 때문에 Grafana에 로그인하지 못하는 사용자가 절대 없어야 하는 경우에는 문제가 될 수 있습니다.

이러한 사용 사례를 위해 사용량 기반 청구를 지원합니다. 이 방식에서는 라이선스에 일정한 수의 사용자가 포함되고, 해당 월에 초과된 활성 사용자에 대해 매월 요금이 청구됩니다.

사용량 기반 청구에는 고객과 Grafana Labs 간의 계약과 라이선스 업데이트가 필요하며, Grafana Enterprise 버전 10.0.0 이상이 [라이선스 토큰을 자동으로 갱신](../../setup-grafana/configure-grafana/enterprise-configuration/index.md#auto_refresh_license)하도록 설정된 경우에만 사용할 수 있습니다.

### 사용자 중복 제거

조직에 사용량 기반 청구가 활성화된 Grafana Enterprise 인스턴스가 여러 개 있는 경우, 각 활성 사용자는 로그인하는 인스턴스 수와 관계없이 라이선스에 한 번만 계산됩니다. 각 Grafana Enterprise 인스턴스는 매일 API를 통해 해시된 사용자 목록을 Grafana Labs에 제출합니다. 각 사용자의 이메일 주소 또는 익명 기기 ID는 단방향 sha256 알고리즘으로 해시되어 Grafana에 제출되며, 여기에서 인스턴스 간에 해시된 사용자의 중복이 제거됩니다.

### 사용량 기반 청구 요청하기

사용량 기반 청구를 요청하려면 Grafana Labs 계정 팀에 문의하거나 [지원 티켓을 제출](https://grafana.com/profile/org#support)하세요.
