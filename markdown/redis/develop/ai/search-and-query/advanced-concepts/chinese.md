<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/advanced-concepts/chinese/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 중국어 지원

Redis Open Source에서 검색과 쿼리를 위한 중국어 지원

중국어 문서 추가 지원은 버전 0.99.0부터 사용할 수 있습니다.

중국어 지원을 사용하면 공백이나 구두점을 사용하는 단순한 토큰화 대신 분절(segmentation)을 사용하여 중국어 문서를 추가하고 토큰화할 수 있습니다.

토큰을 추출하는 방식 때문에 중국어 문서를 인덱싱하는 것은 대부분의 다른 언어로 된 문서를 인덱싱하는 것과 다릅니다. 대부분의 언어는 구분 문자와 공백으로 토큰을 구별할 수 있지만 중국어에서는 그렇지 않은 경우가 많습니다.

중국어 토큰화는 입력 텍스트를 스캔하면서 모든 문자나 문자 시퀀스를 미리 정의된 용어 사전과 대조하고, 주변 용어와 문자를 기반으로 가장 가능성이 높은 일치 항목을 결정하여 수행합니다.

Redis는 이를 위해 [Friso](https://github.com/lionsoul2014/friso) 중국어 토큰화 라이브러리를 사용합니다. 이는 사용자에게 대체로 드러나지 않으며 추가 설정이 필요하지 않은 경우가 많습니다.

## 예제: 쿼리에서 중국어 사용하기

의사 코드로는 다음과 같습니다.

```
FT.CREATE idx ON HASH SCHEMA txt TEXT
HSET docCn txt "Redis支持主从同步。数据可以从主服务器向任意数量的从服务器上同步，从服务器可以是关联其他从服务器的主服务器。这使得Redis可执行单层树复制。从盘可以有意无意的对数据进行写操作。由于完全实现了发布/订阅机制，使得从数据库在任何地方同步树时，可订阅一个频道并接收主服务器完整的消息发布记录。同步对读取操作的可扩展性和数据冗余很有帮助。[8]"
FT.SEARCH idx "数据" LANGUAGE chinese HIGHLIGHT SUMMARIZE
# Outputs:
# <b>数据</b>?... <b>数据</b>进行写操作。由于完全实现了发布... <b>数据</b>冗余很有帮助。[8...
```

Python 클라이언트를 사용하면 다음과 같습니다.

```
# -*- coding: utf-8 -*-

from redisearch.client import Client, Query
from redisearch import TextField

client = Client('idx')
try:
    client.drop_index()
except:
    pass

client.create_index([TextField('txt')])

# Add a document
client.add_document('docCn1',
                    txt='Redis支持主从同步。数据可以从主服务器向任意数量的从服务器上同步从服务器可以是关联其他从服务器的主服务器。这使得Redis可执行单层树复制。从盘可以有意无意的对数据进行写操作。由于完全实现了发布/订阅机制，使得从数据库在任何地方同步树时，可订阅一个频道并接收主服务器完整的消息发布记录。同步对读取操作的可扩展性和数据冗余很有帮助。[8]',
                    language='chinese')
print client.search(Query('数据').summarize().highlight().language('chinese')).docs[0].txt
# Outputs:
# <b>数据</b>?... <b>数据</b>进行写操作。由于完全实现了发布... <b>数据</b>冗余很有帮助。[8...
```

## 사용자 정의 사전 사용하기

사용자 정의 사전을 사용하려면 모듈을 로드할 때 모듈 수준에서 설정할 수 있습니다. `FRISOINI` 설정은 관련 설정과 사전 파일의 경로가 들어 있는 `friso.ini` 파일의 위치를 가리킬 수 있습니다.

기본 `friso.ini` 파일 위치는 없다는 점에 유의하세요. RediSearch에는 자체 `friso.ini`와 사전 파일이 있으며, 이는 빌드 시점에 모듈 바이너리로 컴파일됩니다.
