<!-- 원문: https://docs.sqlalchemy.org/en/21/tutorial/data.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

SQLAlchemy 1.4 / 2.0 Tutorial

이 페이지는 [SQLAlchemy 통합 튜토리얼](index.md)의 일부입니다.

이전: [데이터베이스 메타데이터로 작업하기](metadata.md) | 다음: [INSERT 문 사용하기](data_insert.md)

# 데이터로 작업하기

[트랜잭션과 DBAPI로 작업하기](dbapi_transactions.md#tutorial-working-with-transactions)에서는 Python DBAPI와 그 트랜잭션 상태를 다루는 기초를 배웠습니다. 이어서 [데이터베이스 메타데이터로 작업하기](metadata.md#tutorial-working-with-metadata)에서는 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 관련 객체를 사용해 데이터베이스 테이블, 열, 제약 조건을 SQLAlchemy 안에서 나타내는 방법을 배웠습니다. 이 섹션에서는 위의 두 개념을 결합하여 관계형 데이터베이스 안에서 데이터를 생성하고 선택하고 조작합니다. 데이터베이스와의 상호작용은 **항상** 트랜잭션을 기준으로 이루어지며, 이는 데이터베이스 드라이버가 내부적으로 [autocommit](../core/connections.md#dbapi-autocommit)을 사용하도록 설정했더라도 마찬가지입니다.

이 섹션의 구성은 다음과 같습니다.

- [INSERT 문 사용하기](data_insert.md#tutorial-core-insert) - 데이터베이스에 데이터를 넣기 위해 Core의 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 소개하고 시연합니다. ORM 관점의 INSERT는 다음 섹션인 [ORM을 사용한 데이터 조작](orm_data_manipulation.md#tutorial-orm-data-manipulation)에서 설명합니다.
- [SELECT 문 사용하기](data_select.md#tutorial-selecting-data) - SQLAlchemy에서 가장 많이 사용되는 객체인 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소를 자세히 설명합니다. [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소는 Core 중심 애플리케이션과 ORM 중심 애플리케이션 모두를 위해 SELECT 문을 내보내며, 두 사용 사례를 모두 여기서 설명합니다. 그 밖의 ORM 사용 사례는 뒤의 [쿼리에서 관계 사용하기](orm_related_objects.md#tutorial-select-relationships) 섹션과 [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html#queryguide-toplevel)에서도 다룹니다.
- [UPDATE 문과 DELETE 문 사용하기](data_update.md#tutorial-core-update-delete) - 데이터의 INSERT와 SELECT에 이어, 이 섹션에서는 Core 관점에서 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 및 [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete") 구성 요소의 사용법을 설명합니다. ORM 전용 UPDATE와 DELETE도 마찬가지로 [ORM을 사용한 데이터 조작](orm_data_manipulation.md#tutorial-orm-data-manipulation) 섹션에서 설명합니다.

SQLAlchemy 1.4 / 2.0 Tutorial

다음 튜토리얼 섹션: [INSERT 문 사용하기](data_insert.md)
