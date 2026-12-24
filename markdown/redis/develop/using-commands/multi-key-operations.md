<!-- 원문: https://redis.io/docs/latest/develop/using-commands/multi-key-operations/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 다중 키 연산

Redis 구성과 클러스터링 설정에 따른 다중 키 명령의 동작

Redis의 다중 키 연산을 사용하면 단일 명령으로 여러 키를 다룰 수 있지만, 동작은 Redis 구성과 클러스터링 설정에 따라 크게 달라집니다. 이 페이지는 여러 Redis 구성에서 다중 키 연산을 사용하는 개발자를 위한 빠른 참고 자료입니다.

## 구성

Redis는 다섯 가지 구성을 지원하며, 구성마다 다중 키 명령의 동작이 다릅니다.

1. **ROS/RS 클러스터링 비활성화** - 단일 Redis 인스턴스
2. **ROS, 클러스터링 활성화** - Redis Open Source 클러스터
3. **RS, 클러스터링 활성화, OSS 클러스터 API 활성화** - ROS 클러스터 호환성이 있는 Redis Software
4. **RS, 클러스터링 활성화, OSS 클러스터 API 비활성화** - Redis Software 독자 클러스터링
5. **RS, Active-Active** - Redis Software Active-Active(샤드가 하나여도 클러스터링된 것으로 간주)

ROS는 Redis Open Source를, RS는 Redis Software를 뜻합니다.

## 명령 동작

각 구성에서 명령은 세 가지 동작 중 하나를 보입니다.

- **단일 슬롯**: 명령은 같은 해시 슬롯 안의 키에 대해서만 동작해야 합니다
- **교차 슬롯(모든 샤드)**: 명령은 클러스터의 모든 샤드에 걸쳐 동작할 수 있습니다
- **교차 슬롯(단일 샤드 안)**: 명령은 여러 슬롯에 걸쳐 동작할 수 있지만 단일 샤드 안에서만 가능합니다

## 읽기 전용 명령

| 동작 | 명령 |
|----------|----------|
| **ROS/RS 클러스터링 비활성화:**<br>&ndash; 전체 DB(단일 샤드)<br><br>**ROS 클러스터링 활성화, RS 클러스터링 활성화(OSS 클러스터 API 활성화):**<br>&ndash; 현재 샤드<br><br>**RS 클러스터링 활성화(OSS 클러스터 API 비활성화):**<br>&ndash; 모든 샤드 | DBSIZE, KEYS, SCAN |
| **ROS/RS 클러스터링 비활성화:**<br>&ndash; 교차 슬롯<br><br>**ROS 클러스터링 활성화, RS 클러스터링 활성화(OSS 클러스터 API 활성화):**<br>&ndash; 단일 슬롯<br><br>**RS 클러스터링 활성화(OSS 클러스터 API 비활성화):**<br>&ndash; 교차 슬롯(모든 샤드) | EXISTS, MGET |
| **ROS/RS 클러스터링 비활성화:**<br>&ndash; 교차 슬롯<br><br>**ROS 클러스터링 활성화, RS 클러스터링 활성화(OSS 클러스터 API 활성화), RS 클러스터링 활성화(OSS 클러스터 API 비활성화):**<br>&ndash; 단일 슬롯 | PFCOUNT, SDIFF, SINTER, SINTERCARD, SUNION, WATCH, XREAD, XREADGROUP, ZDIFF, ZINTER, ZINTERCARD, ZUNION |
| **ROS/RS 클러스터링 비활성화:**<br>&ndash; 교차 슬롯<br><br>**ROS 클러스터링 활성화, RS 클러스터링 활성화(OSS 클러스터 API 활성화), RS 클러스터링 활성화(OSS 클러스터 API 비활성화):**<br>&ndash; 단일 샤드 | JSON.MGET<br><br>사용자는 CROSSSLOT 오류를 받지 않습니다. 하지만 클러스터링이 활성화되어 있고 지정한 모든 키가 같은 슬롯에 있지 않으면, 현재 샤드의 모든 슬롯에 대한 부분 결과를 받습니다. |
| **ROS/RS 클러스터링 비활성화:**<br>&ndash; 교차 슬롯(모든 샤드)<br><br>**ROS 클러스터링 활성화, RS 클러스터링 활성화(OSS 클러스터 API 활성화), RS 클러스터링 활성화(OSS 클러스터 API 비활성화):**<br>&ndash; 교차 슬롯(모든 샤드), 트랜잭션에 포함될 수 없음 | TS.MGET, TS.MRANGE, TS.MREVRANGE, TS.QUERYINDEX |

## 읽기-쓰기 명령

| 동작 | 명령 |
|----------|----------|
| **ROS/RS 클러스터링 비활성화:**<br>&ndash; 전체 DB(단일 샤드)<br><br>**ROS 클러스터링 활성화, RS 클러스터링 활성화(OSS 클러스터 API 활성화):**<br>&ndash; 현재 샤드<br><br>**RS 클러스터링 활성화(OSS 클러스터 API 비활성화):**<br>&ndash; 모든 샤드 | FLUSHALL, FLUSHDB |
| **ROS/RS 클러스터링 비활성화:**<br>&ndash; 교차 슬롯<br><br>**ROS 클러스터링 활성화, RS 클러스터링 활성화(OSS 클러스터 API 활성화):**<br>&ndash; 단일 슬롯<br><br>**RS 클러스터링 활성화(OSS 클러스터 API 비활성화):**<br>&ndash; 교차 슬롯(모든 샤드) | DEL, MSET, TOUCH, UNLINK<br><br>참고: Active-Active에서 DEL, MSET, UNLINK는 단일 슬롯입니다 |
| **ROS/RS 클러스터링 비활성화:**<br>&ndash; 교차 슬롯<br><br>**ROS 클러스터링 활성화, RS 클러스터링 활성화(OSS 클러스터 API 활성화), RS 클러스터링 활성화(OSS 클러스터 API 비활성화):**<br>&ndash; 단일 슬롯 | BITOP, BLMOVE, BLMPOP, BLPOP, BRPOP, BRPOPLPUSH, BZMPOP, BZPOPMAX, BZPOPMIN, CMS.MERGE, COPY, GEORADIUS 또는 GEORADIUSBYMEMBER(STORE 또는 STOREDIST 사용), GEOSEARCHSTORE, JSON.MSET, LMOVE, LMPOP, MSETNX, PFMERGE, RENAME, RENAMENX, RPOPLPUSH, SDIFFSTORE, SINTERSTORE, SMOVE, SUNIONSTORE, TDIGEST.MERGE, TS.MADD, ZDIFFSTORE, ZINTERSTORE, ZMPOP, ZRANGESTORE, ZUNIONSTORE |
| **ROS/RS 클러스터링 비활성화:**<br>&ndash; 교차 슬롯<br><br>**ROS 클러스터링 활성화, RS 클러스터링 활성화(OSS 클러스터 API 활성화), RS 클러스터링 활성화(OSS 클러스터 API 비활성화):**<br>&ndash; 단일 샤드 | TS.CREATERULE, TS.DELETERULE<br><br>사용자는 CROSSSLOT 오류를 받지 않습니다. 하지만 클러스터링이 활성화되어 있고 지정한 두 키가 같은 슬롯에 있지 않으면 다음 오류를 받습니다: `(error) ERR TSDB: the key does not exist` |

## 파이프라인, 트랜잭션, 스크립트

| 동작 | 연산 |
|----------|------------|
| **ROS/RS 클러스터링 비활성화:**<br>&ndash; 교차 슬롯<br>**ROS 클러스터링 활성화, RS 클러스터링 활성화(OSS 클러스터 API 활성화):**<br>&ndash; 단일 슬롯<br>**RS 클러스터링 활성화(OSS 클러스터 API 비활성화):**<br>&ndash; 교차 슬롯(모든 샤드) | 파이프라인 |
| **ROS/RS 클러스터링 비활성화:**<br>&ndash; 교차 슬롯<br>**ROS 클러스터링 활성화, RS 클러스터링 활성화(OSS 클러스터 API 활성화), RS 클러스터링 활성화(OSS 클러스터 API 비활성화):**<br>&ndash; 단일 슬롯 | `MULTI/EXEC` 트랜잭션의 키<br>EVAL 또는 EVALSHA로 실행하는 Lua 스크립트의 키 |

## 구성별 예제

### 단일 인스턴스(클러스터링 없음)

단일 Redis 인스턴스에서는 모든 다중 키 연산이 제한 없이 동작합니다.

```redis
# Pipeline operations work across any keys
PIPELINE
SET user:1 "Alice"
SET product:100 "Widget"
GET user:1
GET product:100
EXEC

# Transactions work with any keys
MULTI
SET counter:a 1
SET counter:b 2
INCR counter:a
INCR counter:b
EXEC
```

### 클러스터링된 환경

클러스터링된 설정에서는 슬롯 분포를 고려해야 합니다.

```redis
# This may fail if keys are in different slots
MSET user:1 "Alice" user:2 "Bob"

# Use hash tags to ensure same slot
MSET {users}:1 "Alice" {users}:2 "Bob"

# Check which slot a key belongs to
CLUSTER KEYSLOT user:1
CLUSTER KEYSLOT {users}:1
```

### Active-Active 데이터베이스

Active-Active 데이터베이스에는 쓰기 연산에 대한 추가 제한이 있습니다.

```redis
# Read operations can work across slots
MGET user:1 user:2 product:100

# Write operations must be in same slot
MSET {data}:user:1 "Alice" {data}:user:2 "Bob"
```

## 다중 키 연산 문제 해결

### 흔한 오류 메시지

- **CROSSSLOT**: 요청의 키가 같은 슬롯으로 해시되지 않습니다
- **MOVED**: 키가 다른 노드로 이동했습니다(리샤딩 중)
- **TRYAGAIN**: 연산을 일시적으로 사용할 수 없습니다(마이그레이션 중)

### 해결 방법

1. 관련 키를 묶기 위해 **해시 태그를 사용**합니다
2. 교차 슬롯 연산을 최소화하도록 **데이터 모델을 다시 설계**합니다
3. 오류가 있는 동안 **클러스터 상태를 확인**합니다
4. 일시적 실패에 대한 **재시도 로직을 구현**합니다

## 성능 고려 사항

- **단일 슬롯 연산**은 조율이 필요하지 않으므로 가장 빠릅니다
- **교차 슬롯 연산**은 내부 라우팅 때문에 지연 시간이 더 길 수 있습니다
- **패턴 명령**(KEYS, FLUSHALL)은 모든 샤드를 스캔하므로 비용이 클 수 있습니다
- **모듈 연산**에는 최적화된 교차 슬롯 구현이 있을 수 있습니다

다중 키 연산 요구 사항에 따라 Redis 구성을 선택하고 데이터 모델을 설계하세요.
