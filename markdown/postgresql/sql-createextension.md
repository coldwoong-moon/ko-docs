<!-- 원문: https://www.postgresql.org/docs/19/sql-createextension.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE EXTENSION {#SQL-CREATEEXTENSION}

CREATE EXTENSION: 확장을 설치합니다

## 개요

```text
CREATE EXTENSION [ IF NOT EXISTS ] extension_name
    [ WITH ] [ SCHEMA schema_name ]
             [ VERSION version ]
             [ CASCADE ]
```

## 설명

`CREATE EXTENSION`은 현재 데이터베이스에 새 확장을 로드합니다. 같은 이름의 확장이 이미 로드되어 있지 않아야 합니다.

확장을 로드한다는 것은 본질적으로 확장의 스크립트 파일을 실행하는 것입니다. 스크립트는 일반적으로 함수, 데이터 타입, 연산자, 인덱스 지원 메서드와 같은 새 SQL 객체를 만듭니다. `CREATE EXTENSION`은 또한 만들어진 모든 객체의 식별 정보를 기록하여, `DROP EXTENSION`을 실행하면 이 객체들을 다시 삭제할 수 있게 합니다.

`CREATE EXTENSION`을 실행하는 사용자는 이후의 권한 검사에서 확장의 소유자가 되며, 보통 확장의 스크립트가 만드는 모든 객체의 소유자도 됩니다.

확장을 로드하려면 보통 그 구성 객체를 만드는 데 필요한 것과 같은 권한이 필요합니다. 많은 확장에서 이는 슈퍼유저 권한이 필요함을 의미합니다. 하지만 확장이 제어 파일에 *신뢰할 수 있음*(trusted)으로 표시되어 있으면, 현재 데이터베이스에 대한 `CREATE` 권한이 있는 모든 사용자가 설치할 수 있습니다. 이 경우 확장 객체 자체는 호출한 사용자가 소유하지만, 포함된 객체는 부트스트랩 슈퍼유저가 소유합니다(확장의 스크립트가 명시적으로 호출한 사용자에게 할당하지 않는 한). 이 구성은 호출한 사용자에게 확장을 삭제할 권리를 주지만, 그 안의 개별 객체를 수정할 권리는 주지 않습니다.

## 매개변수

`IF NOT EXISTS`
:   같은 이름의 확장이 이미 존재해도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다. 기존 확장이 현재 사용할 수 있는 스크립트 파일로 만들어졌을 확장과 비슷하다는 보장은 없다는 점에 유의하세요.

`extension_name`
:   설치할 확장의 이름입니다. PostgreSQL은 서버의 확장 제어 경로([extension_control_path](runtime-config-client.md#GUC-EXTENSION-CONTROL-PATH)로 설정)를 통해 찾은 `extension_name.control` 파일의 세부 정보를 사용하여 확장을 만듭니다.

`schema_name`
:   확장이 그 내용의 재배치를 허용하는 경우, 확장의 객체를 설치할 스키마의 이름입니다. 이름을 지정한 스키마는 이미 존재해야 합니다. 지정하지 않고 확장의 제어 파일에도 스키마가 지정되어 있지 않으면 현재의 기본 객체 생성 스키마가 사용됩니다.

    확장이 제어 파일에 `schema` 매개변수를 지정하면 `SCHEMA` 절로 그 스키마를 재정의할 수 없습니다. 보통 `SCHEMA` 절을 지정했는데 확장의 `schema` 매개변수와 충돌하면 오류가 발생합니다. 하지만 `CASCADE` 절도 지정하면 충돌할 때 `schema_name`은 무시됩니다. 지정한 `schema_name`은 제어 파일에 `schema`를 지정하지 않은 필요한 확장을 설치하는 데 사용됩니다.

    확장 자체는 어떤 스키마에도 들어 있지 않은 것으로 간주된다는 점을 기억하세요. 확장에는 데이터베이스 전체에서 고유해야 하는 한정되지 않은 이름이 있습니다. 하지만 확장에 속한 객체는 스키마 안에 있을 수 있습니다.

`version`
:   설치할 확장의 버전입니다. 식별자나 문자열 리터럴로 쓸 수 있습니다. 기본 버전은 확장의 제어 파일에 지정된 버전입니다.

`CASCADE`
:   이 확장이 의존하는 확장 가운데 아직 설치되지 않은 것을 자동으로 설치합니다. 그 확장들의 종속 항목도 마찬가지로 재귀적으로 자동 설치됩니다. `SCHEMA` 절을 지정하면 이렇게 설치되는 모든 확장에 적용됩니다. 문의 다른 옵션은 자동으로 설치되는 확장에 적용되지 않습니다. 특히 항상 그 확장들의 기본 버전이 선택됩니다.

## 참고

`CREATE EXTENSION`을 사용하여 데이터베이스에 확장을 로드하려면 먼저 확장의 지원 파일이 설치되어 있어야 합니다. PostgreSQL과 함께 제공되는 확장의 설치에 관한 정보는 [추가 제공 모듈](contrib.md)에 있습니다.

현재 로드할 수 있는 확장은 [`pg_available_extensions`](https://www.postgresql.org/docs/19/view-pg-available-extensions.html)나 [`pg_available_extension_versions`](https://www.postgresql.org/docs/19/view-pg-available-extension-versions.html) 시스템 뷰에서 확인할 수 있습니다.

!!! caution "Caution"

    슈퍼유저로 확장을 설치하려면 확장의 작성자가 확장 설치 스크립트를 안전한 방식으로 작성했다고 신뢰해야 합니다. 악의적인 사용자가 나중에 부주의하게 작성된 확장 스크립트의 실행을 침해하여 슈퍼유저 권한을 얻을 수 있게 하는 트로이 목마 객체를 만드는 것은 그다지 어렵지 않습니다. 하지만 트로이 목마 객체는 스크립트 실행 중에 `search_path`에 있는 경우에만, 즉 확장의 설치 대상 스키마나 확장이 의존하는 어떤 확장의 스키마에 있는 경우에만 위험합니다. 따라서 스크립트를 주의 깊게 검증하지 않은 확장을 다룰 때의 좋은 경험 법칙은, 신뢰할 수 없는 사용자에게 CREATE 권한이 부여된 적이 없고 앞으로도 부여되지 않을 스키마에만 설치하는 것입니다. 그 확장들이 의존하는 확장도 마찬가지입니다.

    PostgreSQL과 함께 제공되는 확장은 다른 확장에 의존하는 몇 가지를 제외하면 이런 종류의 설치 시점 공격에 안전하다고 여겨집니다. 그 확장들의 문서에 명시된 것처럼, 그러한 확장은 안전한 스키마에 설치하거나, 의존하는 확장과 같은 스키마에 설치하거나, 두 가지를 모두 지켜야 합니다.

새 확장을 작성하는 방법에 관한 정보는 [36.17절](extend-extensions.md)을 참고하세요.

## 예제

현재 데이터베이스에 [hstore](hstore.md) 확장을 설치하고 그 객체를 스키마 `addons`에 두려면 다음과 같이 합니다.

```sql
CREATE EXTENSION hstore SCHEMA addons;
```

같은 일을 하는 또 다른 방법은 다음과 같습니다.

```sql
SET search_path = addons;
CREATE EXTENSION hstore;
```

## 호환성

`CREATE EXTENSION`은 PostgreSQL 확장입니다.

## 함께 보기

-   [ALTER EXTENSION](sql-alterextension.md)
-   [DROP EXTENSION](sql-dropextension.md)
