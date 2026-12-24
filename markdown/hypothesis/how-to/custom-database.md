<!-- 원문: https://hypothesis.readthedocs.io/en/latest/how-to/custom-database.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 사용자 정의 Hypothesis 데이터베이스 작성하기

[`ExampleDatabase`](../reference/api.md#hypothesis.database.ExampleDatabase "hypothesis.database.ExampleDatabase") 클래스를 직접 정의하려면 [`save()`](../reference/api.md#hypothesis.database.ExampleDatabase.save "hypothesis.database.ExampleDatabase.save"), [`fetch()`](../reference/api.md#hypothesis.database.ExampleDatabase.fetch "hypothesis.database.ExampleDatabase.fetch"), [`delete()`](../reference/api.md#hypothesis.database.ExampleDatabase.delete "hypothesis.database.ExampleDatabase.delete") 메서드를 구현하세요.

예를 들어 다음은 [`sqlite`](../../python/library/sqlite3.md#module-sqlite3 "(in Python v3.15)")를 백엔드 데이터 저장소로 사용하는 간단한 데이터베이스 클래스입니다.

```python
import sqlite3
from collections.abc import Iterable

from hypothesis.database import ExampleDatabase

class SQLiteExampleDatabase(ExampleDatabase):
    def __init__(self, db_path: str):
        self.conn = sqlite3.connect(db_path)

        self.conn.execute("""
            CREATE TABLE examples (
                key BLOB,
                value BLOB,
                UNIQUE (key, value)
            )
        """)

    def save(self, key: bytes, value: bytes) -> None:
        self.conn.execute(
            "INSERT OR IGNORE INTO examples VALUES (?, ?)",
            (key, value),
        )

    def fetch(self, key: bytes) -> Iterable[bytes]:
        cursor = self.conn.execute("SELECT value FROM examples WHERE key = ?", (key,))
        yield from [value[0] for value in cursor.fetchall()]

    def delete(self, key: bytes, value: bytes) -> None:
        self.conn.execute(
            "DELETE FROM examples WHERE key = ? AND value = ?",
            (key, value),
        )
```

데이터베이스 클래스가 [`move()`](../reference/api.md#hypothesis.database.ExampleDatabase.move "hypothesis.database.ExampleDatabase.move")를 반드시 구현해야 하는 것은 아닙니다. 이동의 기본 구현은 이전 키의 값을 [`delete()`](../reference/api.md#hypothesis.database.ExampleDatabase.delete "hypothesis.database.ExampleDatabase.delete")로 삭제한 뒤 새 키에 값을 [`save()`](../reference/api.md#hypothesis.database.ExampleDatabase.save "hypothesis.database.ExampleDatabase.save")로 저장하는 것입니다. 예를 들어 백엔드 저장소가 더 효율적인 이동 구현을 제공한다면 [`move()`](../reference/api.md#hypothesis.database.ExampleDatabase.move "hypothesis.database.ExampleDatabase.move")를 재정의해 이 동작을 바꿀 수 있습니다.

## 변경 감지

데이터베이스 클래스에서 변경 감지를 지원하려면, 백엔드 데이터베이스 저장소에서 값이 저장, 삭제, 이동될 때마다 [`_broadcast_change()`](../reference/api.md#hypothesis.database.ExampleDatabase._broadcast_change "hypothesis.database.ExampleDatabase._broadcast_change")를 호출해야 합니다. 이를 추적하는 방법은 데이터베이스 클래스의 세부 사항에 따라 다릅니다. 예를 들어 [`DirectoryBasedExampleDatabase`](../reference/api.md#hypothesis.database.DirectoryBasedExampleDatabase "hypothesis.database.DirectoryBasedExampleDatabase")에서 Hypothesis는 변경 이벤트를 알리기 위해 [watchdog](https://pypi.org/project/watchdog/)으로 파일 시스템 감시자를 설치합니다.

관련된 유용한 메서드로 [`_start_listening()`](../reference/api.md#hypothesis.database.ExampleDatabase._start_listening "hypothesis.database.ExampleDatabase._start_listening")과 [`_stop_listening()`](../reference/api.md#hypothesis.database.ExampleDatabase._stop_listening "hypothesis.database.ExampleDatabase._stop_listening")이 있습니다. 데이터베이스 클래스는 이를 재정의해 비용이 큰 감지 작업을 언제 시작하고 멈출지 알 수 있습니다. 자세한 내용은 해당 문서를 참고하세요.
