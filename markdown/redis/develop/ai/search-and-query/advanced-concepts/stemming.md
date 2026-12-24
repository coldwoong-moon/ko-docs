<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/advanced-concepts/stemming/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 어간 추출

어간 추출 지원

RediSearch는 어간 추출, 즉 단어의 기본형을 인덱스에 추가하는 기능을 지원합니다. 예를 들어 "`hiring`"을 쿼리하면 "`hire`"와 "`hired`"의 결과도 반환할 수 있습니다.

현재 어간 추출 지원은 Snowball 어간 추출기 라이브러리를 기반으로 하며, 대부분의 유럽 언어와 아랍어 등을 지원합니다. 아래의 "[지원 언어](#supported-languages)" 절을 참고하세요. 곧 더 많은 언어를 포함하기를 바랍니다(특정 언어 지원이 필요하면 이슈를 열어 주세요).

자세한 내용은 [Snowball Stemmer 웹 사이트](https://snowballstem.org/)를 참고하세요.

## 동작 방식

어간 추출은 같은 단어의 서로 다른 형태를 공통 어근인 "어간"으로 매핑합니다. 예를 들어 영어 어간 추출기는 *studied*, *studies*, *study*를 *studi*로 매핑합니다. 따라서 *studied*를 검색하면 다른 형태만 있는 문서도 찾습니다.

인덱스를 만들 때 어간 추출기가 어떤 언어를 적용할지 정의하려면 전체 인덱스나 특정 필드에 `LANGUAGE` 매개변수를 지정해야 합니다. 자세한 내용은 [FT.CREATE](https://redis.io/docs/latest/commands/ft.create/) 구문을 확인하세요.

**언어 정의가 있는 인덱스 만들기**

단일 `TEXT` 필드 "`wort`"가 있는 독일어 단어 "`wort:`"의 인덱스를 만듭니다.

```bash
redis> FT.CREATE idx:german ON HASH PREFIX 1 "wort:" LANGUAGE GERMAN SCHEMA wort TEXT
```

**단어 추가하기**

독일어에서 어간이 같은 몇 가지 단어, 즉 단어 `stück`(영어로 `piece`)의 모든 변형을 추가합니다. `stück stücke stuck stucke` => `stuck`

```bash
redis> HSET wort:1 wort stück
(integer) 1
redis> HSET wort:2 wort stücke
(integer) 1
redis> HSET wort:3 wort stuck
(integer) 1
redis> HSET wort:4 wort stucke
(integer) 1
```

**공통 어간 검색하기**

"stuck"(독일어로 "조각")을 검색합니다. v2.10부터 `LANGUAGE` 인수는 검색에 사용하는 인덱스를 만들 때 지정하지 않은 경우에만 지정하면 됩니다.
"`ü`"가 포함된 단어의 결과는 UTF-8로 인코딩된다는 점에 유의하세요.

```bash
redis> FT.SEARCH idx:german '@wort:(stuck)' German
1) (integer) 4
2) "wort:3"
3) 1) "wort"
   2) "stuck"
4) "wort:4"
5) 1) "wort"
   2) "stucke"
6) "wort:1"
7) 1) "wort"
   2) "st\xc3\xbcck"
8) "wort:2"
9) 1) "wort"
   2) "st\xc3\xbccke"
```

## 지원 언어

다음 언어를 지원하며, 인덱싱하거나 쿼리할 때 소문자로 엔진에 전달할 수 있습니다.

- `arabic`
- `armenian`
- `basque`
- `catalan`
- `chinese`(아래 참고)
- `danish`
- `dutch`
- `english`
- `finnish`
- `french`
- `german`
- `greek`
- `hindi`
- `hungarian`
- `indonesian`
- `irish`
- `italian`
- `lithuanian`
- `malay`
- `nepali`
- `norwegian`
- `portuguese`
- `romanian`
- `russian`
- `serbian`
- `spanish`
- `swedish`
- `tagalog`
- `tamil`
- `turkish`
- `yiddish`

## 중국어 지원

토큰을 추출하는 방식 때문에 중국어 문서를 인덱싱하는 것은 대부분의 다른 언어로 된 문서를 인덱싱하는 것과 다릅니다. 대부분의 언어는 구분 문자와 공백으로 토큰을 구별할 수 있지만 중국어에서는 그렇지 않은 경우가 많습니다.

중국어 토큰화는 입력 텍스트를 스캔하면서 모든 문자나 문자 시퀀스를 미리 정의된 용어 사전과 대조하고, 주변 용어와 문자를 기반으로 가장 가능성이 높은 일치 항목을 결정하여 수행합니다.

Redis Open Source는 이를 위해 [Friso](https://github.com/lionsoul2014/friso) 중국어 토큰화 라이브러리를 사용합니다. 이는 사용자에게 대체로 드러나지 않으며 추가 설정이 필요하지 않은 경우가 많습니다.

## 사용자 정의 사전 사용하기

사용자 정의 사전을 사용하려면 모듈을 로드할 때 모듈 수준에서 설정할 수 있습니다. `FRISOINI` 설정은 관련 설정과 사전 파일의 경로가 들어 있는 `friso.ini` 파일의 위치를 가리킬 수 있습니다.

기본 `friso.ini` 파일 위치는 없다는 점에 유의하세요. RedisSearch에는 자체 `friso.ini`와 사전 파일이 있으며, 이는 빌드 시점에 모듈 바이너리로 컴파일됩니다.
