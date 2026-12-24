<!-- 원문: https://www.postgresql.org/docs/19/ecpg-cpp.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 34.13. C++ 애플리케이션 {#ECPG-CPP}

ECPG는 C++ 애플리케이션을 제한적으로 지원합니다. 이 절에서는 몇 가지 주의 사항을 설명합니다.

`ecpg` 전처리기는 C(또는 C와 비슷한 것)와 임베디드 SQL 명령으로 작성된 입력 파일을 받아, 임베디드 SQL 명령을 C 언어 코드 조각으로 변환하고, 마지막으로 `.c` 파일을 생성합니다. `ecpg`가 생성하는 C 언어 코드 조각이 사용하는 라이브러리 함수의 헤더 파일 선언은 C++에서 사용할 때 `extern "C" { ... }` 블록으로 감싸지므로, C++에서 매끄럽게 동작할 것입니다.

하지만 일반적으로 `ecpg` 전처리기는 C만 이해하며, C++ 언어의 특수 구문과 예약어를 처리하지 않습니다. 따라서 C++ 고유의 복잡한 기능을 사용하는 C++ 애플리케이션 코드에 작성된 일부 임베디드 SQL 코드는 올바르게 전처리되지 않거나 예상대로 동작하지 않을 수 있습니다.

C++ 애플리케이션에서 임베디드 SQL 코드를 사용하는 안전한 방법은 C++ 애플리케이션 코드가 데이터베이스에 접근하기 위해 호출하는 C 모듈 안에 ECPG 호출을 숨기고, 이를 나머지 C++ 코드와 함께 링크하는 것입니다. 이에 대해서는 [34.13.2절](#ECPG-CPP-AND-C)을 참고하세요.

## 34.13.1. 호스트 변수의 스코프 {#ECPG-CPP-SCOPE}

`ecpg` 전처리기는 C의 변수 스코프를 이해합니다. C 언어에서는 변수의 스코프가 코드 블록을 기반으로 하므로 이는 비교적 간단합니다. 하지만 C++에서는 클래스 멤버 변수가 선언된 위치와 다른 코드 블록에서 참조되므로, `ecpg` 전처리기는 클래스 멤버 변수의 스코프를 이해하지 못합니다.

예를 들어 다음과 같은 경우 `ecpg` 전처리기는 `test` 메서드에서 변수 `dbname`에 대한 선언을 찾을 수 없으므로 오류가 발생합니다.

```text
class TestCpp
{
    EXEC SQL BEGIN DECLARE SECTION;
    char dbname[1024];
    EXEC SQL END DECLARE SECTION;

  public:
    TestCpp();
    void test();
    ~TestCpp();
};

TestCpp::TestCpp()
{
    EXEC SQL CONNECT TO testdb1;
    EXEC SQL SELECT pg_catalog.set_config('search_path', '', false); EXEC SQL COMMIT;
}

void Test::test()
{
    EXEC SQL SELECT current_database() INTO :dbname;
    printf("current_database = %s\n", dbname);
}

TestCpp::~TestCpp()
{
    EXEC SQL DISCONNECT ALL;
}
```

이 코드는 다음과 같은 오류를 일으킵니다.

```text
ecpg test_cpp.pgc
test_cpp.pgc:28: ERROR: variable "dbname" is not declared
```

이 스코프 문제를 피하기 위해 지역 변수를 중간 저장소로 사용하도록 `test` 메서드를 수정할 수 있습니다. 하지만 이 접근 방식은 코드를 보기 흉하게 만들고 성능을 떨어뜨리므로 좋지 않은 우회 방법일 뿐입니다.

```text
void TestCpp::test()
{
    EXEC SQL BEGIN DECLARE SECTION;
    char tmp[1024];
    EXEC SQL END DECLARE SECTION;

    EXEC SQL SELECT current_database() INTO :tmp;
    strlcpy(dbname, tmp, sizeof(tmp));

    printf("current_database = %s\n", dbname);
}
```

## 34.13.2. 외부 C 모듈을 사용한 C++ 애플리케이션 개발 {#ECPG-CPP-AND-C}

C++에서 `ecpg` 전처리기의 이러한 기술적 제한을 이해한다면, C++ 애플리케이션이 ECPG 기능을 사용할 수 있도록 링크 단계에서 C 오브젝트와 C++ 오브젝트를 링크하는 것이 C++ 코드에 임베디드 SQL 명령을 직접 작성하는 것보다 나을 수 있다는 결론에 이를 수 있습니다. 이 절에서는 간단한 예제로 일부 임베디드 SQL 명령을 C++ 애플리케이션 코드에서 분리하는 방법을 설명합니다. 이 예제에서 애플리케이션은 C++로 구현하고, PostgreSQL 서버에 연결하는 데는 C와 ECPG를 사용합니다.

C 파일(`*.pgc`), 헤더 파일, C++ 파일, 이렇게 세 종류의 파일을 생성해야 합니다.

<a id="ECPG-CPP-AND-C-TEST-MOD-PGC"></a>`test_mod.pgc`
:   C에 포함된 SQL 명령을 실행하는 서브루틴 모듈입니다. 전처리기가 이를 `test_mod.c`로 변환합니다.

    ```text
    #include "test_mod.h"
    #include <stdio.h>

    void
    db_connect()
    {
        EXEC SQL CONNECT TO testdb1;
        EXEC SQL SELECT pg_catalog.set_config('search_path', '', false); EXEC SQL COMMIT;
    }

    void
    db_test()
    {
        EXEC SQL BEGIN DECLARE SECTION;
        char dbname[1024];
        EXEC SQL END DECLARE SECTION;

        EXEC SQL SELECT current_database() INTO :dbname;
        printf("current_database = %s\n", dbname);
    }

    void
    db_disconnect()
    {
        EXEC SQL DISCONNECT ALL;
    }
    ```

<a id="ECPG-CPP-AND-C-TEST-MOD-H"></a>`test_mod.h`
:   C 모듈(`test_mod.pgc`)에 있는 함수의 선언이 담긴 헤더 파일입니다. `test_cpp.cpp`가 이를 포함합니다. 이 파일은 C++ 모듈에서 링크되므로 선언을 `extern "C"` 블록으로 감싸야 합니다.

    ```text
    #ifdef __cplusplus
    extern "C" {
    #endif

    void db_connect();
    void db_test();
    void db_disconnect();

    #ifdef __cplusplus
    }
    #endif
    ```

<a id="ECPG-CPP-AND-C-TEST-CPP-CPP"></a>`test_cpp.cpp`
:   `main` 루틴을 포함하는 애플리케이션의 주 코드이며, 이 예제에서는 C++ 클래스도 포함합니다.

    ```text
    #include "test_mod.h"

    class TestCpp
    {
      public:
        TestCpp();
        void test();
        ~TestCpp();
    };

    TestCpp::TestCpp()
    {
        db_connect();
    }

    void
    TestCpp::test()
    {
        db_test();
    }

    TestCpp::~TestCpp()
    {
        db_disconnect();
    }

    int
    main(void)
    {
        TestCpp *t = new TestCpp();

        t->test();
        return 0;
    }
    ```

애플리케이션을 빌드하려면 다음과 같이 진행하세요. `ecpg`를 실행하여 `test_mod.pgc`를 `test_mod.c`로 변환하고, C 컴파일러로 `test_mod.c`를 컴파일하여 `test_mod.o`를 생성합니다.

```text
ecpg -o test_mod.c test_mod.pgc
cc -c test_mod.c -o test_mod.o
```

다음으로 C++ 컴파일러로 `test_cpp.cpp`를 컴파일하여 `test_cpp.o`를 생성합니다.

```text
c++ -c test_cpp.cpp -o test_cpp.o
```

마지막으로 C++ 컴파일러 드라이버를 사용하여 이 오브젝트 파일 `test_cpp.o`와 `test_mod.o`를 하나의 실행 파일로 링크합니다.

```text
c++ test_cpp.o test_mod.o -lecpg -o test_cpp
```
