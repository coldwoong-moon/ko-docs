<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/indexing/schema-definition/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 스키마 정의

인덱스의 스키마를 정의하는 방법입니다.

인덱스 구조는 스키마로 정의합니다. 스키마는 필드와 필드의 타입, 필드를 인덱싱하거나 저장할지 여부, 그 밖의 추가 설정 옵션을 지정합니다. 스키마를 적절히 설정하면 검색 성능을 최적화하고 인덱스의 저장 공간 요구량을 제어할 수 있습니다.

```
FT.CREATE idx 
    ON HASH 
    PREFIX 1 blog:post: 
SCHEMA 
    title TEXT WEIGHT 5.0
    content TEXT
    author TAG
    created_date NUMERIC SORTABLE
    views NUMERIC
```

이 예제에서는 키 이름이 `blog:post:`로 시작하는 모든 해시 문서를 인덱싱할 `idx`라는 인덱스의 스키마를 정의합니다.
스키마에는 `title`, `content`, `author`, `created_date`, `views` 필드가 있습니다. `TEXT` 타입은 `title`과 `content` 필드가 텍스트 기반임을 나타내고, `author` 필드에는 `TAG` 타입을, `created_date`와 `views` 필드에는 `NUMERIC` 타입을 사용합니다. 또한 검색 결과에서 관련성을 더 높이기 위해 `title` 필드에 가중치 5.0을 할당하고, 이 필드를 기준으로 정렬할 수 있도록 `created_date`를 `SORTABLE`로 표시합니다.

사용할 수 있는 필드 타입과 옵션에 대한 자세한 내용은 [`FT.CREATE`](https://redis.io/docs/latest/commands/ft.create/) 페이지에서 볼 수 있습니다.

## 추가 스키마 정의 예제

##### 구분자로 나뉜 태그 인덱싱하기

각 카테고리가 `;` 문자로 구분된 `categories` 속성을 가진 책을 인덱싱합니다.

```
FT.CREATE books-idx 
    ON HASH 
    PREFIX 1 book:details 
SCHEMA 
    title TEXT 
    categories TAG SEPARATOR ";"
```

##### 하나의 필드를 여러 방식으로 인덱싱하기

해시의 `sku` 속성을 `TAG`와 `TEXT` 두 가지로 인덱싱합니다.

```
FT.CREATE idx 
    ON HASH 
    PREFIX 1 blog:post: 
SCHEMA 
    sku AS sku_text TEXT 
    sku AS sku_tag TAG SORTABLE
```

##### 여러 접두사를 가진 문서 인덱싱하기

저자 데이터를 담은 해시와 책 데이터를 담은 해시, 서로 다른 두 해시를 인덱싱합니다.

```
FT.CREATE author-books-idx 
    ON HASH 
    PREFIX 2 author:details: book:details: 
SCHEMA
    author_id TAG SORTABLE 
    author_ids TAG 
    title TEXT name TEXT
```

이 예제에서 저자 데이터의 키는 `author:details:<id>` 키 패턴을 사용하고, 책 데이터의 키는 `book:details:<id>` 패턴을 사용합니다.

##### `FILTER`를 사용하여 필드가 특정 값을 지정한 경우에만 문서 인덱싱하기

이름이 G로 시작하는 저자를 인덱싱합니다.

```
FT.CREATE g-authors-idx 
    ON HASH 
    PREFIX 1 author:details 
    FILTER 'startswith(@name, "G")' 
SCHEMA 
    name TEXT
```

부제가 있는 책만 인덱싱합니다.

```
FT.CREATE subtitled-books-idx
    ON HASH 
    PREFIX 1 book:details 
    FILTER '@subtitle != ""' 
SCHEMA 
    title TEXT
```

##### JSONPath 표현식으로 JSON 문서 인덱싱하기

`title`과 `categories` 필드가 있는 JSON 문서를 인덱싱합니다. `title` 필드는 `TEXT`로, `categories` 필드는 `TAG`로 인덱싱합니다.

```
FT.CREATE idx 
    ON JSON 
SCHEMA 
    $.title AS title TEXT 
    $.categories AS categories TAG
```

사용할 수 있는 필드 타입과 옵션에 대한 자세한 내용은 [`FT.CREATE`](https://redis.io/docs/latest/commands/ft.create/) 페이지에서 볼 수 있습니다.
