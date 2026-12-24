<!-- 원문: https://alembic.sqlalchemy.org/en/latest/api/overview.html | Alembic 1.20.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 개요

참고

이 절은 **Alembic의 내부 API**에 대한 기술적 개요입니다. 이 절은 Alembic의 기능을 확장하려는 개발자에게만 유용하며, 일반 사용자는 이 절을 **읽을 필요가 없습니다**.

Alembic 내부의 주요 기능을 시각화한 것이 다음 그림입니다. 모듈과 클래스 상자는 각 단위가 제공하는 모든 작업을 나열한 것이 아니라, 각 시스템의 주된 목적을 전달하기 위한 대표적인 요소만 일부 보여 줍니다.

![../../../../alembic/_images/api_overview.png.webp](../../../alembic/_images/api_overview.png.webp)

Alembic의 스크립트 실행기는 [설정](config.md#alembic-config-toplevel) 모듈에 있습니다. 이 모듈은 [`Config`](config.md#alembic.config.Config "alembic.config.Config") 객체를 만들어 [명령](commands.md#alembic-command-toplevel)의 알맞은 함수에 전달합니다. [명령](commands.md#alembic-command-toplevel) 안의 함수는 보통 버전 파일 모음을 나타내는 [`ScriptDirectory`](script.md#alembic.script.ScriptDirectory "alembic.script.ScriptDirectory") 인스턴스와, 환경의 `env.py` 스크립트에 전달되는 설정 파사드인 [`EnvironmentContext`](runtime.md#alembic.runtime.environment.EnvironmentContext "alembic.runtime.environment.EnvironmentContext")를 인스턴스화합니다.

[`EnvironmentContext`](runtime.md#alembic.runtime.environment.EnvironmentContext "alembic.runtime.environment.EnvironmentContext") 객체는 `env.py` 스크립트 안에서 사용하는 주된 객체입니다. 주요 목적은 데이터베이스 구현을 참조하는 실제 마이그레이션 엔진인 [`MigrationContext`](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext") 객체를 만들고 사용하기 위한 파사드입니다. `env.py` 스크립트 안에서 이 객체에 대해 호출하는 주된 메서드는 [`EnvironmentContext.configure()`](runtime.md#alembic.runtime.environment.EnvironmentContext.configure "alembic.runtime.environment.EnvironmentContext.configure") 메서드이며, 데이터베이스 연결과 동작 설정으로 [`MigrationContext`](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")를 설정합니다. 트랜잭션 구분과 마이그레이션 실행을 위한 메서드도 제공하지만, 이 메서드들은 결국 설정된 [`MigrationContext`](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")를 호출합니다.

[`MigrationContext`](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")는 애플리케이션의 다른 부분에서 데이터베이스로 가는 관문이며, 실제 데이터베이스 통신을 하고 ALTER TABLE 같은 다양한 DDL 지시자의 구체적인 SQL 텍스트를 만드는 방법을 아는 [`DefaultImpl`](ddl.md#alembic.ddl.impl.DefaultImpl "alembic.ddl.impl.DefaultImpl") 객체를 만듭니다. [`DefaultImpl`](ddl.md#alembic.ddl.impl.DefaultImpl "alembic.ddl.impl.DefaultImpl")에는 데이터베이스 백엔드별 서브클래스가 있습니다. “오프라인” 모드(예: `--sql`)에서 [`MigrationContext`](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")는 데이터베이스 대신 파일 출력 스트림으로 SQL을 만듭니다.

업그레이드나 다운그레이드 작업 중에는 [`MigrationContext`](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")에서 시작하여 [`ScriptDirectory`](script.md#alembic.script.ScriptDirectory "alembic.script.ScriptDirectory")와 함께 특정한 일련의 마이그레이션 스크립트가 호출됩니다. 실제 스크립트 자체는 특정 데이터베이스 작업에 대한 최종 사용자 인터페이스를 제공하는 [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 객체를 사용합니다. [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 객체는 사용자가 확장할 수 있는 일련의 “작업 지시자” 객체를 기반으로 생성되며, 이 객체들은 [내장 작업 객체](operations.md#alembic-operations-ops-toplevel) 모듈에서 시작합니다.

Alembic의 또 다른 두드러진 기능은 Python 코드가 들어 있는 새 마이그레이션 스크립트를 만드는 “autogenerate” 기능입니다. autogenerate 기능은 [자동 생성](autogenerate.md#alembic-autogenerate-toplevel)에서 시작하며, `--autogenerate` 플래그를 전달했을 때 [`alembic.command.revision()`](commands.md#alembic.command.revision "alembic.command.revision") 명령에서만 사용됩니다. autogenerate는 데이터베이스 연결에 접근하고 autogenerate 비교를 위한 백엔드별 규칙에 접근하기 위해 [`MigrationContext`](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")와 [`DefaultImpl`](ddl.md#alembic.ddl.impl.DefaultImpl "alembic.ddl.impl.DefaultImpl")을 참조합니다. 또한 스크립트로 렌더링할 작업을 나타내기 위해 [내장 작업 객체](operations.md#alembic-operations-ops-toplevel)을 사용합니다.
