<!-- 원문: https://grafana.com/docs/grafana/latest/fundamentals/getting-started/first-dashboards/get-started-grafana-ms-sql-server/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana와 MS SQL Server 시작하기

Microsoft SQL Server는 개발 및 프로덕션 환경에서 널리 사용되는 인기 있는 관계형 데이터베이스 관리 시스템입니다. 이 주제에서는 MS SQL Server 데이터베이스의 메트릭을 표시하는 일련의 대시보드를 Grafana에서 만드는 단계를 안내합니다.

#### MS SQL Server 다운로드하기

MS SQL Server는 Windows 또는 Linux 운영 체제와 Docker 컨테이너에 설치할 수 있습니다. 사용 가능한 모든 옵션의 전체 목록은 [MS SQL Server 다운로드 페이지](https://www.microsoft.com/en-us/sql-server/sql-server-downloads)를 참고하세요.

#### MS SQL Server 설치하기

MS SQL Server는 Grafana를 실행하는 호스트나 원격 서버에 설치할 수 있습니다. [다운로드 페이지](https://www.microsoft.com/en-us/sql-server/sql-server-downloads)에서 소프트웨어를 설치하려면 해당 설정 안내를 따르세요.

Windows 호스트를 사용하지만 Linux 환경에서 Grafana와 MS SQL 데이터 소스를 사용하려면 [WSL로 Grafana 개발 환경 설정하기](https://grafana.com/blog/2021/03/03/how-to-set-up-a-grafana-development-environment-on-a-windows-pc-using-wsl) 블로그 게시물을 참고하세요. 이를 통해 [grafana/grafana](https://github.com/grafana/grafana) GitHub 저장소에서 제공하는 리소스를 활용할 수 있습니다. 여기에는 MS SQL Server를 비롯한 지원되는 데이터 소스 모음과 함께 사용할 수 있는 테스트 데이터 및 미리 설정된 대시보드가 있습니다.

#### MS SQL 데이터 소스 추가하기

MSSQL에서 인증하는 방법은 여러 가지입니다. 다음과 같이 시작합니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭하고 `mssql`로 필터링합니다.
1. **Microsoft SQL Server** 옵션을 선택합니다.
1. 오른쪽 위에서 **Create a Microsoft SQL Server data source**를 클릭하여 설정 페이지를 엽니다.
1. 원하는 인증 방법을 선택하고 아래에 설명된 대로 올바른 정보를 입력합니다.
1. **Save & test**를 클릭합니다.

##### 일반 설정

| 이름 | 설명 |
| ---------- | --------------------------------------------------------------------------------------------------------------------- |
| `Name` | 데이터 소스 이름. 패널과 쿼리에서 데이터 소스를 참조할 때 사용하는 이름입니다. |
| `Host` | MS SQL 인스턴스의 IP 주소/호스트 이름과 선택적 포트. 포트를 생략하면 기본값 1433이 사용됩니다. |
| `Database` | MS SQL 데이터베이스의 이름. |

##### SQL Server 인증

| 이름 | 설명 |
| ---------- | ------------------------------- |
| `User` | 데이터베이스 사용자의 로그인/사용자 이름. |
| `Password` | 데이터베이스 사용자의 비밀번호. |

##### Windows Active Directory (Kerberos)

Windows Active Directory/Kerberos로 인증하는 네 가지 방법은 다음과 같습니다.

!!! note

    현재 Grafana Cloud에서는 Windows Active Directory(Kerberos) 인증이 지원되지 않습니다.

| 방법 | 설명 |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Username + password** | 도메인 사용자와 비밀번호를 입력합니다. |
| **Keytab file** | 인증에 사용할 유효한 keytab 파일의 경로를 지정합니다. |
| **Credential cache** | 호스트에서 `kinit`으로 로그인하고 자격 증명 캐시의 경로를 전달합니다. 캐시 경로는 해당 호스트에서 `klist`를 실행하여 찾을 수 있습니다. |
| **Credential cache file** | 이 옵션을 사용하면 여러 유효한 설정을 둘 수 있으며 호스트, 데이터베이스, 사용자를 기준으로 매칭합니다. 이 표 아래의 JSON 예제를 참고하세요. |

```json
[
  {
    "user": "grot@GF.LAB",
    "database": "dbone",
    "address": "mysql1.mydomain.com:3306",
    "credentialCache": "/tmp/krb5cc_1000"
  },
  {
    "user": "grot@GF.LAB",
    "database": "dbtwo",
    "address": "mysql2.gf.lab",
    "credentialCache": "/tmp/krb5cc_1000"
  }
]
```

[grafana/grafana](https://github.com/grafana/grafana/tree/main) 저장소에서 설치한 경우 `gdev-mssql` 데이터 소스를 사용할 수 있습니다. 이 데이터 소스를 추가하면 테스트 데이터베이스에서 생성된 메트릭을 보여 주는 세 개의 패널이 있는 `Datasource tests - MSSQL` 대시보드를 사용할 수 있습니다.

[그림: MS SQL Server 대시보드](https://grafana.com/static/img/docs/getting-started/gdev-sql-dashboard.png)

선택적으로 이 대시보드로 여러 가지를 시험하며 다음과 같이 맞춤 설정해 보세요.

- 다른 패널 만들기
- 패널 제목 변경하기
- 데이터 폴링 빈도 변경하기
- 데이터가 표시되는 기간 변경하기
- 패널을 다시 배치하고 크기 조절하기

#### 대시보드 만들기 시작하기

미리 패키징된 MS SQL 데이터 소스와 테스트 데이터를 사용하는 방법을 어느 정도 파악했으니, 다음 단계는 개발 또는 샌드박스 영역에 자체 MS SQL Server 데이터베이스 인스턴스와 데이터를 설정하는 것입니다.

자체 MS SQL Server 인스턴스에서 데이터를 가져오려면 이 주제의 4단계 지침을 사용하여 데이터 소스를 추가합니다. Grafana [Explore](../../../visualizations/explore/index.md)에서 모니터링하려는 메트릭을 실험하는 쿼리를 작성합니다.

선별된 쿼리 목록이 준비되면 SQL Server 데이터베이스의 메트릭을 렌더링하는 [대시보드](../../../visualizations/dashboards/index.md)를 만듭니다. 문제 해결, 사용자 권한, 알려진 문제, 쿼리 예제는 [Grafana에서 Microsoft SQL Server 사용하기](https://grafana.com/docs/grafana/latest/datasources/mssql/)를 참고하세요.
