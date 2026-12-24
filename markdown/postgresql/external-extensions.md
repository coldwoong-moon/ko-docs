<!-- 원문: https://www.postgresql.org/docs/19/external-extensions.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# H.4. 확장 {#EXTERNAL-EXTENSIONS}

PostgreSQL은 쉽게 확장할 수 있도록 설계되었습니다. 이 때문에 데이터베이스에 로드된 확장은 내장된 기능과 똑같이 동작할 수 있습니다. 소스 코드와 함께 제공되는 `contrib/` 디렉터리에는 여러 확장이 들어 있으며, 이는 [부록 F](contrib.md)에서 설명합니다. [PostGIS](https://postgis.net/)처럼 독립적으로 개발되는 확장도 있습니다. PostgreSQL 복제 솔루션조차 외부에서 개발할 수 있습니다. 예를 들어 [Slony-I](https://www.slony.info)는 코어 프로젝트와 독립적으로 개발되는 인기 있는 주/대기 복제 솔루션입니다.
