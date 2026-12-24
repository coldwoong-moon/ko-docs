<!-- 원문: https://www.postgresql.org/docs/19/logicaldecoding-walsender.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 47.3. 스트리밍 복제 프로토콜 인터페이스 {#LOGICALDECODING-WALSENDER}

다음 명령은

-   `CREATE_REPLICATION_SLOT slot_name LOGICAL output_plugin`

-   `DROP_REPLICATION_SLOT slot_name` [ `WAIT` ]

-   `START_REPLICATION SLOT slot_name LOGICAL ...`

각각 복제 슬롯을 생성하고, 삭제하고, 복제 슬롯의 변경을 스트리밍하는 데 사용됩니다. 이 명령들은 복제 접속을 통해서만 사용할 수 있으며, SQL을 통해서는 사용할 수 없습니다. 이 명령들에 관한 자세한 내용은 [54.4절](https://www.postgresql.org/docs/19/protocol-replication.html)을 참고하세요.

스트리밍 복제 접속을 통해 논리적 디코딩을 제어하는 데 [pg_recvlogical](app-pgrecvlogical.md) 명령을 사용할 수 있습니다. (이 명령은 내부적으로 위의 명령들을 사용합니다.)
