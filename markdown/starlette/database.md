<!-- 원문: https://starlette.dev/database/ | Starlette 1.11.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

Starlette은 특정 데이터베이스 구현에 엄격하게 묶여 있지 않습니다.

원하는 비동기 데이터베이스 라이브러리를 자유롭게 사용할 수 있습니다. 많이 쓰이는 선택지는 다음과 같습니다.

- [SQLAlchemy](https://www.sqlalchemy.org/) - 네이티브 비동기를 지원하는(2.0 이상) Python SQL 툴킷.
- [SQLModel](https://sqlmodel.tiangolo.com/) - 단순함을 위해 설계된 Python용 SQL 데이터베이스 라이브러리로, SQLAlchemy와 Pydantic을 기반으로 만들어졌습니다.
- [Tortoise ORM](https://tortoise.github.io/) - Django에서 영감을 받은, 사용하기 쉬운 asyncio ORM.
- [Piccolo](https://piccolo-orm.com/) - 빠르고 사용하기 편한 ORM이자 쿼리 빌더.

구체적인 연결 및 쿼리 패턴은 선택한 데이터베이스 라이브러리의 문서를 참고하세요.
