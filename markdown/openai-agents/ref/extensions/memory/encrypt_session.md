<!-- 원문: https://openai.github.io/openai-agents-python/ref/extensions/memory/encrypt_session/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `EncryptedSession`

<a id="agents.extensions.memory.encrypt_session.EncryptedSession"></a>

기반 클래스: `SessionABC`

TTL 기반 만료를 지원하는, Session 구현을 위한 암호화 래퍼입니다.

이 클래스는 임의의 SessionABC 구현을 감싸, 세션별 키 파생을 사용하는 Fernet 암호화와 오래된 데이터의 자동 만료를 통해 저장된 항목의 투명한 암호화/복호화를 제공합니다.

인증되고 만료되지 않은 암호화된 봉투만 기록으로 반환됩니다. 평문 레코드와 불완전한 봉투는 마이그레이션되지 않고 건너뜁니다. 레거시 기록을 가져오려면 애플리케이션이 그 출처를 검증하고 신뢰할 수 있는 항목을 ``add_items``를 통해 명시적으로 써야 합니다.

항목이 만료되면(TTL 초과) 조회 중에 조용히 건너뜁니다. 만료된 레코드는 기반 저장소에 남아 있습니다. 기본적으로 유효한 항목을 찾기 위해 유지된 전체 기록을 읽을 수 있습니다. ``get_items`` 호출당 조회하고 풀어내는 항목의 누적 개수를 제한하려면 ``max_scan_items``를 설정하세요. 겹치는 백필 윈도는 다시 계산됩니다. 이는 항목의 바이트 크기, 백엔드 내부 작업, 경과 시간 또는 ``pop_item`` 작업을 제한하지 않습니다. 기본 SQLite 및 SQLAlchemy 저장소에서 자동 압축이 성공하면, 인증된 만료 봉투의 연속된 접두 부분을 제한된 배치로 회수합니다.

참고: 만료된 토큰은 애플리케이션 서버의 시스템 시계를 기준으로 거부됩니다. 시계 오차로 인해 유효한 토큰이 거부되지 않도록 환경의 모든 서버를 NTP로 동기화하세요.

소스 코드: [`agents/extensions/memory/encrypt_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/encrypt_session.py#L124-L495)

### `session_settings` {#agents.extensions.memory.encrypt_session.EncryptedSession.session_settings}

`property` `writable`

```python
session_settings: SessionSettings | None
```

기반 세션에서 세션 설정을 가져옵니다.

<a id="agents.extensions.memory.encrypt_session.EncryptedSession.__init__"></a>

### `__init__`

```python
__init__(
    session_id: str,
    underlying_session: SessionABC,
    encryption_key: str,
    ttl: int = 600,
    max_scan_items: int | None = None,
)
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `session_id` | `str` | 이 세션의 ID입니다. | *필수* |
| `underlying_session` | `SessionABC` | 실제 세션 저장소입니다(예: SQLiteSession, SQLAlchemySession). | *필수* |
| `encryption_key` | `str` | Fernet.generate_key().decode("ascii") 같은 고엔트로피 마스터 키 또는 안전하게 프로비저닝된 무작위 시크릿입니다. 키를 비밀로 유지하고, 재시작 후 저장된 데이터를 읽으려면 동일한 키와 session_id를 재사용하세요. 호환성을 위해 원시 문자열도 계속 받지만, 비밀번호와 기타 저엔트로피 시크릿은 적합하지 않습니다. HKDF는 비밀번호를 강화하지 않으며, 세션 ID 솔트는 비밀 엔트로피를 추가하지 않습니다. | *필수* |
| `ttl` | `int` | 토큰 유효 기간(초)입니다(기본값 10분). | `600` |
| `max_scan_items` | `int \| None` | 읽기당 항목 한도인 양수이며, None이면 작업을 제한하지 않습니다(기본값). 기반 저장소는 요청된 제한을 지켜야 합니다. 마지막 전체 윈도가 실제로는 저장소 전체인 경우에도, 한도 안에서 완전한 결과를 확정할 수 없으면 RuntimeError를 발생시킵니다. 다시 시도하기 전에 한도를 늘리거나 기반 저장소에 유지된 기록을 관리하세요. 한도가 설정된 경우 음수인 실제 조회 제한은 저장소를 읽기 전에 ValueError를 발생시킵니다. 기록을 요청하지 않으려면 0을 사용하세요. | `None` |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | max_scan_items가 양수가 아닌 경우입니다. |

소스 코드: [`agents/extensions/memory/encrypt_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/encrypt_session.py#L150-L195)

### `pop_item` {#agents.extensions.memory.encrypt_session.EncryptedSession.pop_item}

`async`

```python
pop_item(
    *,
    wrapper: RunContextWrapper[Any] | None = None,
) -> TResponseInputItem | None
```

만료되었거나 봉투가 아닌 항목을 건너뛰고 읽을 수 있는 최신 항목을 제거합니다.

기본 ``SQLiteSession`` 꺼내기의 경우 인증은 SQLite 트랜잭션 안에서 실행됩니다. ``InvalidToken`` 실패 시, TTL이 만료된 경우를 포함하여 인증되지 않은 항목의 암호문과 위치는 변경되지 않습니다.

다른 백엔드, 래퍼, ``pop_item``을 재정의하는 서브클래스는 기존 위임 동작을 유지합니다. 이들은 이러한 원자적 인증 보장을 제공하지 않습니다. 읽을 수 없는 암호화된 항목이 해당 레거시 경로로 제거될 수 있으므로, 꺼내기 전에 올바른 암호화 키를 사용하세요.

소스 코드: [`agents/extensions/memory/encrypt_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/encrypt_session.py#L448-L484)

