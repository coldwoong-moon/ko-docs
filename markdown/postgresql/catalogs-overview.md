<!-- 원문: https://www.postgresql.org/docs/19/catalogs-overview.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.1. 개요 {#CATALOGS-OVERVIEW}

[표 52.1](#CATALOG-TABLE)은 시스템 카탈로그를 나열합니다. 각 카탈로그에 대한 더 자세한 문서는 아래에 이어집니다.

대부분의 시스템 카탈로그는 데이터베이스를 생성할 때 템플릿 데이터베이스에서 복사되며, 이후에는 데이터베이스마다 고유합니다. 일부 카탈로그는 클러스터의 모든 데이터베이스가 물리적으로 공유합니다. 이는 개별 카탈로그의 설명에 표시되어 있습니다.

<a id="CATALOG-TABLE"></a>**표 52.1. 시스템 카탈로그**

| 카탈로그 이름 | 용도 |
| --- | --- |
| [`pg_aggregate`](catalog-pg-aggregate.md) | 집계 함수 |
| [`pg_am`](catalog-pg-am.md) | 릴레이션 접근 메서드 |
| [`pg_amop`](catalog-pg-amop.md) | 접근 메서드 연산자 |
| [`pg_amproc`](catalog-pg-amproc.md) | 접근 메서드 지원 함수 |
| [`pg_attrdef`](catalog-pg-attrdef.md) | 열 기본값 |
| [`pg_attribute`](catalog-pg-attribute.md) | 테이블 열("어트리뷰트") |
| [`pg_authid`](catalog-pg-authid.md) | 권한 부여 식별자(역할) |
| [`pg_auth_members`](catalog-pg-auth-members.md) | 권한 부여 식별자의 멤버십 관계 |
| [`pg_cast`](catalog-pg-cast.md) | 캐스트(데이터 타입 변환) |
| [`pg_class`](catalog-pg-class.md) | 테이블, 인덱스, 시퀀스, 뷰("릴레이션") |
| [`pg_collation`](catalog-pg-collation.md) | 콜레이션(로케일 정보) |
| [`pg_constraint`](catalog-pg-constraint.md) | 체크 제약 조건, 고유 제약 조건, 기본 키 제약 조건, 외래 키 제약 조건 |
| [`pg_conversion`](catalog-pg-conversion.md) | 인코딩 변환 정보 |
| [`pg_database`](catalog-pg-database.md) | 이 데이터베이스 클러스터 안의 데이터베이스 |
| [`pg_db_role_setting`](catalog-pg-db-role-setting.md) | 역할별 및 데이터베이스별 설정 |
| [`pg_default_acl`](catalog-pg-default-acl.md) | 객체 유형의 기본 권한 |
| [`pg_depend`](catalog-pg-depend.md) | 데이터베이스 객체 사이의 의존성 |
| [`pg_description`](catalog-pg-description.md) | 데이터베이스 객체에 대한 설명 또는 주석 |
| [`pg_enum`](catalog-pg-enum.md) | 열거형 레이블과 값의 정의 |
| [`pg_event_trigger`](catalog-pg-event-trigger.md) | 이벤트 트리거 |
| [`pg_extension`](catalog-pg-extension.md) | 설치된 확장 |
| [`pg_foreign_data_wrapper`](catalog-pg-foreign-data-wrapper.md) | 외부 데이터 래퍼 정의 |
| [`pg_foreign_server`](catalog-pg-foreign-server.md) | 외부 서버 정의 |
| [`pg_foreign_table`](catalog-pg-foreign-table.md) | 외부 테이블의 추가 정보 |
| [`pg_index`](catalog-pg-index.md) | 인덱스의 추가 정보 |
| [`pg_inherits`](catalog-pg-inherits.md) | 테이블 상속 계층 구조 |
| [`pg_init_privs`](catalog-pg-init-privs.md) | 객체의 초기 권한 |
| [`pg_language`](catalog-pg-language.md) | 함수를 작성하는 언어 |
| [`pg_largeobject`](catalog-pg-largeobject.md) | 대형 객체의 데이터 페이지 |
| [`pg_largeobject_metadata`](catalog-pg-largeobject-metadata.md) | 대형 객체의 메타데이터 |
| [`pg_namespace`](catalog-pg-namespace.md) | 스키마 |
| [`pg_opclass`](catalog-pg-opclass.md) | 접근 메서드 연산자 클래스 |
| [`pg_operator`](catalog-pg-operator.md) | 연산자 |
| [`pg_opfamily`](catalog-pg-opfamily.md) | 접근 메서드 연산자 패밀리 |
| [`pg_parameter_acl`](catalog-pg-parameter-acl.md) | 권한이 부여된 구성 매개변수 |
| [`pg_partitioned_table`](catalog-pg-partitioned-table.md) | 테이블의 파티션 키에 대한 정보 |
| [`pg_policy`](catalog-pg-policy.md) | 행 보안 정책 |
| [`pg_proc`](catalog-pg-proc.md) | 함수와 프로시저 |
| [`pg_publication`](catalog-pg-publication.md) | 논리적 복제를 위한 발행 |
| [`pg_publication_namespace`](catalog-pg-publication-namespace.md) | 스키마와 발행의 매핑 |
| [`pg_publication_rel`](catalog-pg-publication-rel.md) | 릴레이션과 발행의 매핑 |
| [`pg_range`](catalog-pg-range.md) | 범위 타입에 대한 정보 |
| [`pg_replication_origin`](catalog-pg-replication-origin.md) | 등록된 복제 원점 |
| [`pg_rewrite`](catalog-pg-rewrite.md) | 쿼리 재작성 규칙 |
| [`pg_seclabel`](catalog-pg-seclabel.md) | 데이터베이스 객체의 보안 레이블 |
| [`pg_sequence`](catalog-pg-sequence.md) | 시퀀스에 대한 정보 |
| [`pg_shdepend`](catalog-pg-shdepend.md) | 공유 객체에 대한 의존성 |
| [`pg_shdescription`](catalog-pg-shdescription.md) | 공유 객체에 대한 주석 |
| [`pg_shseclabel`](catalog-pg-shseclabel.md) | 공유 데이터베이스 객체의 보안 레이블 |
| [`pg_statistic`](catalog-pg-statistic.md) | 플래너 통계 |
| [`pg_statistic_ext`](catalog-pg-statistic-ext.md) | 확장된 플래너 통계(정의) |
| [`pg_statistic_ext_data`](catalog-pg-statistic-ext-data.md) | 확장된 플래너 통계(생성된 통계) |
| [`pg_subscription`](catalog-pg-subscription.md) | 논리적 복제 구독 |
| [`pg_subscription_rel`](catalog-pg-subscription-rel.md) | 구독의 릴레이션 상태 |
| [`pg_tablespace`](catalog-pg-tablespace.md) | 이 데이터베이스 클러스터 안의 테이블스페이스 |
| [`pg_transform`](catalog-pg-transform.md) | 트랜스폼(데이터 타입과 절차적 언어 사이의 변환) |
| [`pg_trigger`](catalog-pg-trigger.md) | 트리거 |
| [`pg_ts_config`](catalog-pg-ts-config.md) | 텍스트 검색 구성 |
| [`pg_ts_config_map`](catalog-pg-ts-config-map.md) | 텍스트 검색 구성의 토큰 매핑 |
| [`pg_ts_dict`](catalog-pg-ts-dict.md) | 텍스트 검색 사전 |
| [`pg_ts_parser`](catalog-pg-ts-parser.md) | 텍스트 검색 파서 |
| [`pg_ts_template`](catalog-pg-ts-template.md) | 텍스트 검색 템플릿 |
| [`pg_type`](catalog-pg-type.md) | 데이터 타입 |
| [`pg_user_mapping`](catalog-pg-user-mapping.md) | 사용자와 외부 서버의 매핑 |
