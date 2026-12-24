<!-- 원문: https://docs.langchain.com/oss/python/langchain/sql-agent | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# SQL 에이전트 만들기

## 개요

이 튜토리얼에서는 LangChain [에이전트](agents.md)를 사용해 SQL 데이터베이스에 대한 질문에 답할 수 있는 에이전트를 만드는 방법을 알아봅니다.

개략적으로 에이전트는 다음을 수행합니다.

1. 데이터베이스에서 사용할 수 있는 테이블과 스키마 가져오기
1. 질문과 관련 있는 테이블 결정하기
1. 관련 테이블의 스키마 가져오기
1. 질문과 스키마의 정보를 바탕으로 쿼리 생성하기
1. LLM을 사용해 쿼리에 흔한 실수가 있는지 다시 확인하기
1. 쿼리를 실행하고 결과 반환하기
1. 쿼리가 성공할 때까지 데이터베이스 엔진이 드러낸 실수 수정하기
1. 결과를 바탕으로 응답 구성하기

!!! warning

    SQL 데이터베이스에 대한 Q&A 시스템을 만들려면 모델이 생성한 SQL 쿼리를 실행해야 합니다. 여기에는 본질적인 위험이 있습니다. 데이터베이스 연결 권한은 항상 에이전트에 필요한 만큼만 최대한 좁게 지정하세요. 이렇게 하면 모델 기반 시스템을 만드는 위험이 없어지지는 않지만 줄어듭니다.

### 개념

이 튜토리얼에서는 다음 개념을 다룹니다.

- SQL 데이터베이스에서 읽기 위한 [도구](tools.md)
- LangChain [에이전트](agents.md)
- [휴먼 인 더 루프](human-in-the-loop.md) 과정

## 준비

1. **의존성 설치하기**

    === "pip"

        ```bash
        pip install langchain langgraph
        ```

2. **LangSmith 설정하기**

    [LangSmith](https://smith.langchain.com)를 설정해 체인이나 에이전트 안에서 일어나는 일을 살펴봅니다. 그런 다음 아래 환경 변수를 설정합니다.

    ```shell
    export LANGSMITH_TRACING="true"
    export LANGSMITH_API_KEY="..."
    ```

## SQL 에이전트 구축하기

1. **LLM 선택하기**

    [도구 호출](https://docs.langchain.com/oss/python/integrations/providers/overview)을 지원하는 모델을 선택합니다.

    === "OpenAI"

        👉 [OpenAI 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/openai)를 읽어 보세요

        === "pip"

            ```bash
            pip install -U "langchain[openai]"
            ```

        === "uv"

            ```bash
            uv add "langchain[openai]"
            ```

        === "init_chat_model"

            ```python
            import os
            from langchain.chat_models import init_chat_model

            os.environ["OPENAI_API_KEY"] = "sk-..."

            model = init_chat_model("gpt-6.1-sol")
            ```

        === "모델 클래스"

            ```python
            import os
            from langchain_openai import ChatOpenAI

            os.environ["OPENAI_API_KEY"] = "sk-..."

            model = ChatOpenAI(model="gpt-6.1-sol")
            ```

    === "Anthropic"

        👉 [Anthropic 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/anthropic)를 읽어 보세요

        === "pip"

            ```bash
            pip install -U "langchain[anthropic]"
            ```

        === "uv"

            ```bash
            uv add "langchain[anthropic]"
            ```

        === "init_chat_model"

            ```python
            import os
            from langchain.chat_models import init_chat_model

            os.environ["ANTHROPIC_API_KEY"] = "sk-..."

            model = init_chat_model("claude-sonnet-4-6")
            ```

        === "모델 클래스"

            ```python
            import os
            from langchain_anthropic import ChatAnthropic

            os.environ["ANTHROPIC_API_KEY"] = "sk-..."

            model = ChatAnthropic(model="claude-sonnet-4-6")
            ```

    === "Azure"

        👉 [Azure 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/azure_chat_openai)를 읽어 보세요

        === "pip"

            ```bash
            pip install -U "langchain[openai]"
            ```

        === "uv"

            ```bash
            uv add "langchain[openai]"
            ```

        === "init_chat_model"

            ```python
            import os
            from langchain.chat_models import init_chat_model

            os.environ["AZURE_OPENAI_API_KEY"] = "..."
            os.environ["AZURE_OPENAI_ENDPOINT"] = "..."
            os.environ["OPENAI_API_VERSION"] = "2025-03-01-preview"

            model = init_chat_model(
                "azure_openai:gpt-6.1-sol",
                azure_deployment=os.environ["AZURE_OPENAI_DEPLOYMENT_NAME"],
            )
            ```

        === "모델 클래스"

            ```python
            import os
            from langchain_openai import AzureChatOpenAI

            os.environ["AZURE_OPENAI_API_KEY"] = "..."
            os.environ["AZURE_OPENAI_ENDPOINT"] = "..."
            os.environ["OPENAI_API_VERSION"] = "2025-03-01-preview"

            model = AzureChatOpenAI(
                model="gpt-6.1-sol",
                azure_deployment=os.environ["AZURE_OPENAI_DEPLOYMENT_NAME"]
            )
            ```

    === "Google Gemini"

        👉 [Google GenAI 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/google_generative_ai)를 읽어 보세요

        === "pip"

            ```bash
            pip install -U "langchain[google-genai]"
            ```

        === "uv"

            ```bash
            uv add "langchain[google-genai]"
            ```

        === "init_chat_model"

            ```python
            import os
            from langchain.chat_models import init_chat_model

            os.environ["GOOGLE_API_KEY"] = "..."

            model = init_chat_model("google_genai:gemini-4-hydrogen")
            ```

        === "모델 클래스"

            ```python
            import os
            from langchain_google_genai import ChatGoogleGenerativeAI

            os.environ["GOOGLE_API_KEY"] = "..."

            model = ChatGoogleGenerativeAI(model="gemini-4-hydrogen")
            ```

    === "AWS Bedrock"

        👉 [AWS Bedrock 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/bedrock)를 읽어 보세요

        === "pip"

            ```bash
            pip install -U "langchain[aws]"
            ```

        === "uv"

            ```bash
            uv add "langchain[aws]"
            ```

        === "init_chat_model"

            ```python
            from langchain.chat_models import init_chat_model

            # Follow the steps here to configure your credentials:
            # https://docs.aws.amazon.com/bedrock/latest/userguide/getting-started.html

            model = init_chat_model(
                "us.anthropic.claude-sonnet-4-6",
                model_provider="bedrock_converse",
            )
            ```

        === "모델 클래스"

            ```python
            from langchain_aws import ChatBedrock

            model = ChatBedrock(model="us.anthropic.claude-sonnet-4-6")
            ```

    === "HuggingFace"

        👉 [HuggingFace 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/huggingface)를 읽어 보세요

        === "pip"

            ```bash
            pip install -U "langchain[huggingface]"
            ```

        === "uv"

            ```bash
            uv add "langchain[huggingface]"
            ```

        === "init_chat_model"

            ```python
            import os
            from langchain.chat_models import init_chat_model

            os.environ["HUGGINGFACEHUB_API_TOKEN"] = "hf_..."

            model = init_chat_model(
                "microsoft/Phi-3-mini-4k-instruct",
                model_provider="huggingface",
                temperature=0.7,
                max_tokens=1024,
            )
            ```

        === "모델 클래스"

            ```python
            import os
            from langchain_huggingface import ChatHuggingFace, HuggingFaceEndpoint

            os.environ["HUGGINGFACEHUB_API_TOKEN"] = "hf_..."

            llm = HuggingFaceEndpoint(
                repo_id="microsoft/Phi-3-mini-4k-instruct",
                temperature=0.7,
                max_length=1024,
            )
            model = ChatHuggingFace(llm=llm)
            ```

    === "OpenRouter"

        👉 [OpenRouter 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/openrouter)를 읽어 보세요

        === "pip"

            ```bash
            pip install -U "langchain-openrouter"
            ```

        === "uv"

            ```bash
            uv add "langchain-openrouter"
            ```

        === "init_chat_model"

            ```python
            import os
            from langchain.chat_models import init_chat_model

            os.environ["OPENROUTER_API_KEY"] = "sk-..."

            model = init_chat_model(
                "auto",
                model_provider="openrouter",
            )
            ```

        === "모델 클래스"

            ```python
            import os
            from langchain_openrouter import ChatOpenRouter

            os.environ["OPENROUTER_API_KEY"] = "sk-..."

            model = ChatOpenRouter(model="auto")
            ```

    === "Vercel AI Gateway"

        👉 [Vercel AI Gateway 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/vercel-ai-gateway)를 읽어 보세요

        === "pip"

            ```bash
            pip install -U "langchain[openai]"
            ```

        === "uv"

            ```bash
            uv add "langchain[openai]"
            ```

        === "init_chat_model"

            ```python
            import os
            from langchain.chat_models import init_chat_model

            os.environ["AI_GATEWAY_API_KEY"] = "vck_..."

            model = init_chat_model(
                "openai:anthropic/claude-sonnet-4-6",
                base_url="https://ai-gateway.vercel.sh/v1",
                api_key=os.environ["AI_GATEWAY_API_KEY"],
            )
            ```

        === "모델 클래스"

            ```python
            import os
            from langchain_openai import ChatOpenAI

            os.environ["AI_GATEWAY_API_KEY"] = "vck_..."

            model = ChatOpenAI(
                model="anthropic/claude-sonnet-4-6",
                base_url="https://ai-gateway.vercel.sh/v1",
                api_key=os.environ["AI_GATEWAY_API_KEY"],
            )
            ```

    아래 예제에 표시된 출력은 OpenAI를 사용한 것입니다.

2. **데이터베이스 설정하기**

    이 튜토리얼에서는 [SQLite 데이터베이스](https://www.sqlitetutorial.net/sqlite-sample-database/)를 만듭니다. SQLite는 설정하고 사용하기 쉬운 가벼운 데이터베이스입니다. 디지털 미디어 상점을 나타내는 예제 데이터베이스인 `chinook` 데이터베이스를 불러옵니다.

    편의를 위해 데이터베이스(`Chinook.db`)를 공개 GCS 버킷에 호스팅해 두었습니다.

    ```python
    import pathlib

    import requests

    url = "https://storage.googleapis.com/benchmarks-artifacts/chinook/Chinook.db"
    local_path = pathlib.Path("Chinook.db")

    if local_path.exists():
        print(f"{local_path} already exists, skipping download.")
    else:
        response = requests.get(url, timeout=60)
        if response.status_code == 200:
            local_path.write_bytes(response.content)
            print(f"File downloaded and saved as {local_path}")
        else:
            print(f"Failed to download the file. Status code: {response.status_code}")
    ```

    Python의 내장 `sqlite3` 모듈로 데이터베이스와 상호작용합니다.

    ```python
    import sqlite3

    con = sqlite3.connect("Chinook.db")
    cursor = con.cursor()

    cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    tables = [row[0] for row in cursor.fetchall() if not row[0].startswith("sqlite_")]

    print("Dialect: sqlite")
    print(f"Available tables: {tables}")

    cursor.execute("SELECT * FROM Artist LIMIT 5;")
    print(f"Sample output: {cursor.fetchall()}")
    con.close()
    ```

    ```
    Dialect: sqlite
    Available tables: ['Album', 'Artist', 'Customer', 'Employee', 'Genre', 'Invoice', 'InvoiceLine', 'MediaType', 'Playlist', 'PlaylistTrack', 'Track']
    Sample output: [(1, 'AC/DC'), (2, 'Accept'), (3, 'Aerosmith'), (4, 'Alanis Morissette'), (5, 'Alice In Chains')]
    ```

3. **데이터베이스 상호작용을 위한 도구 추가하기**

    !!! warning

        다음 데이터베이스 도구는 시연 목적으로만 만든 최소한의 래퍼입니다. 안전하지 않으며 프로덕션에서 사용하도록 만들어지지 않았습니다. 데이터베이스 권한을 좁게 지정하고, 모델이 생성한 SQL을 실행하기 전에 애플리케이션에 맞는 검증을 추가하세요.

    `langchain.tools`의 `@tool` 데코레이터를 사용해 데이터베이스 [도구](tools.md)를 얇은 래퍼로 구현할 수 있습니다.

    ```python
    import sqlite3

    from langchain.tools import tool

    # Below are minimal tools for demonstration purposes.
    # They are not intended to be secure or for production use.

    @tool
    def sql_db_list_tables() -> str:
        """Input is an empty string, output is a comma-separated list of tables in the database."""
        con = sqlite3.connect("Chinook.db")
        try:
            cursor = con.cursor()
            cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
            tables = [row[0] for row in cursor.fetchall() if not row[0].startswith("sqlite_")]
            return ", ".join(tables)
        finally:
            con.close()

    @tool
    def sql_db_schema(table_names: str) -> str:
        """Input to this tool is a comma-separated list of tables, output is the schema and sample rows for those tables.
        Be sure that the tables actually exist by calling sql_db_list_tables first!
        Example Input: table1, table2, table3
        """
        con = sqlite3.connect("Chinook.db")
        try:
            cursor = con.cursor()
            cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
            valid_tables = {row[0] for row in cursor.fetchall() if not row[0].startswith("sqlite_")}
            results = []
            for table in table_names.split(","):
                table = table.strip()
                if table not in valid_tables:
                    results.append(f"Error: table_names {{{table!r}}} not found in database")
                    continue
                cursor.execute("SELECT sql FROM sqlite_master WHERE type='table' AND name=?;", (table,))
                schema_row = cursor.fetchone()
                if schema_row:
                    results.append(schema_row[0])
                    try:
                        quoted_table = '"' + table.replace('"', '""') + '"'
                        cursor.execute(f"SELECT * FROM {quoted_table} LIMIT 3;")
                        rows = cursor.fetchall()
                        if rows:
                            col_names = [description[0] for description in cursor.description]
                            results.append(
                                f"/*\n3 rows from {table} table:\n"
                                + "\t".join(col_names)
                                + "\n"
                                + "\n".join("\t".join(str(x) for x in row) for row in rows)
                                + "\n*/"
                            )
                    except Exception as e:
                        results.append(f"Error fetching sample rows: {e}")
            return "\n\n".join(results)
        finally:
            con.close()

    @tool
    def sql_db_query(query: str) -> str:
        """Input to this tool is a detailed and correct SQL query, output is a result from the database.
        If the query is not correct, an error message will be returned.
        If an error is returned, rewrite the query, check the query, and try again.
        If you encounter an issue with Unknown column 'xxxx' in 'field list', use sql_db_schema to query the correct table fields.
        """
        con = sqlite3.connect("Chinook.db")
        try:
            cursor = con.cursor()
            cursor.execute(query)
            res = cursor.fetchall()
            return str(res)
        except Exception as e:
            return f"Error: {e}"
        finally:
            con.close()

    @tool
    def sql_db_query_checker(query: str) -> str:
        """Use this tool to double check if your query is correct before executing it.
        Always use this tool before executing a query with sql_db_query!
        """
        trigger_prompt = f"""{query}
    Double check the sqlite query above for common mistakes, including:
    - Using NOT IN with NULL values
    - Using UNION when UNION ALL should have been used
    - Using BETWEEN for exclusive ranges
    - Data type mismatch in predicates
    - Properly quoting identifiers
    - Using the correct number of arguments for functions
    - Casting to the correct data type
    - Using the proper columns for joins

    If there are any of the above mistakes, rewrite the query. If there are no mistakes, just reproduce the original query.

    Output the final SQL query only.

    SQL Query: """

        response = model.invoke(trigger_prompt)
        return response.text.strip()

    tools = [sql_db_list_tables, sql_db_schema, sql_db_query, sql_db_query_checker]

    # Use a distinct loop variable so it does not shadow the `tool` decorator.
    for t in tools:
        print(f"{t.name}: {t.description}\n")
    ```

    ```
    sql_db_query: Input to this tool is a detailed and correct SQL query, output is a result from the database.
        If the query is not correct, an error message will be returned.
        If an error is returned, rewrite the query, check the query, and try again.
        If you encounter an issue with Unknown column 'xxxx' in 'field list', use sql_db_schema to query the correct table fields.

    sql_db_schema: Input to this tool is a comma-separated list of tables, output is the schema and sample rows for those tables.
        Be sure that the tables actually exist by calling sql_db_list_tables first!
        Example Input: table1, table2, table3

    sql_db_list_tables: Input is an empty string, output is a comma-separated list of tables in the database.

    sql_db_query_checker: Use this tool to double check if your query is correct before executing it.
        Always use this tool before executing a query with sql_db_query!
    ```

4. **에이전트 만들기**

    [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)를 사용해 최소한의 코드로 [ReAct 에이전트](https://arxiv.org/pdf/2210.03629)를 만듭니다. 에이전트는 요청을 해석해 SQL 명령을 생성하고, 도구가 이를 실행합니다. 명령에 오류가 있으면 오류 메시지가 모델에 반환됩니다. 그러면 모델은 원래 요청과 새 오류 메시지를 살펴보고 새 명령을 생성할 수 있습니다. LLM이 명령을 성공적으로 생성하거나 종료 횟수에 도달할 때까지 계속할 수 있습니다. 모델에 피드백(여기서는 오류 메시지)을 제공하는 이 패턴은 매우 강력합니다.

    동작을 사용자 지정하도록 설명이 담긴 시스템 프롬프트로 에이전트를 초기화합니다.

    ```python
    system_prompt = """
    You are an agent designed to interact with a SQL database.
    Given an input question, create a syntactically correct {dialect} query to run,
    then look at the results of the query and return the answer. Unless the user
    specifies a specific number of examples they wish to obtain, always limit your
    query to at most {top_k} results.

    You can order the results by a relevant column to return the most interesting
    examples in the database. Never query for all the columns from a specific table,
    only ask for the relevant columns given the question.

    You MUST double check your query before executing it. If you get an error while
    executing a query, rewrite the query and try again.

    DO NOT make any DML statements (INSERT, UPDATE, DELETE, DROP etc.) to the
    database.

    To start you should ALWAYS look at the tables in the database to see what you
    can query. Do NOT skip this step.

    Then you should query the schema of the most relevant tables.
    """.format(
        dialect="sqlite",
        top_k=5,
    )
    ```

    이제 모델, 도구, 프롬프트로 에이전트를 만듭니다.

    ```python
    from langchain.agents import create_agent

    agent = create_agent(
        model,
        tools,
        system_prompt=system_prompt,
    )
    ```

5. **에이전트 실행하기**

    샘플 쿼리로 에이전트를 실행하고 동작을 관찰합니다.

    ```python
    question = "Which genre on average has the longest tracks?"

    for step in agent.stream(
        {"messages": [{"role": "user", "content": question}]},
        stream_mode="values",
        version="v2",
    ):
        step["data"]["messages"][-1].pretty_print()
    ```

    - **[예제 트레이스 보기](https://smith.langchain.com/public/fa76965e-9cb1-49c0-93a6-1ff78fd9b044/r)**

        이 예제의 공개 LangSmith 실행을 엽니다.

    ```
    ================================ Human Message =================================

    Which genre on average has the longest tracks?
    ================================== Ai Message ==================================
    Tool Calls:
      sql_db_list_tables (call_BQsWg8P65apHc8BTJ1NPDvnM)
     Call ID: call_BQsWg8P65apHc8BTJ1NPDvnM
      Args:
    ================================= Tool Message =================================
    Name: sql_db_list_tables

    Album, Artist, Customer, Employee, Genre, Invoice, InvoiceLine, MediaType, Playlist, PlaylistTrack, Track
    ================================== Ai Message ==================================
    Tool Calls:
      sql_db_schema (call_i89tjKECFSeERbuACYm4w0cU)
     Call ID: call_i89tjKECFSeERbuACYm4w0cU
      Args:
        table_names: Track, Genre
    ================================= Tool Message =================================
    Name: sql_db_schema

    CREATE TABLE "Genre" (
    	"GenreId" INTEGER NOT NULL,
    	"Name" NVARCHAR(120),
    	PRIMARY KEY ("GenreId")
    )

    /*
    3 rows from Genre table:
    GenreId	Name
    1	Rock
    2	Jazz
    3	Metal
    */

    CREATE TABLE "Track" (
    	"TrackId" INTEGER NOT NULL,
    	"Name" NVARCHAR(200) NOT NULL,
    	"AlbumId" INTEGER,
    	"MediaTypeId" INTEGER NOT NULL,
    	"GenreId" INTEGER,
    	"Composer" NVARCHAR(220),
    	"Milliseconds" INTEGER NOT NULL,
    	"Bytes" INTEGER,
    	"UnitPrice" NUMERIC(10, 2) NOT NULL,
    	PRIMARY KEY ("TrackId"),
    	FOREIGN KEY("MediaTypeId") REFERENCES "MediaType" ("MediaTypeId"),
    	FOREIGN KEY("GenreId") REFERENCES "Genre" ("GenreId"),
    	FOREIGN KEY("AlbumId") REFERENCES "Album" ("AlbumId")
    )

    /*
    3 rows from Track table:
    TrackId	Name	AlbumId	MediaTypeId	GenreId	Composer	Milliseconds	Bytes	UnitPrice
    1	For Those About To Rock (We Salute You)	1	1	1	Angus Young, Malcolm Young, Brian Johnson	343719	11170334	0.99
    2	Balls to the Wall	2	2	1	U. Dirkschneider, W. Hoffmann, H. Frank, P. Baltes, S. Kaufmann, G. Hoffmann	342562	5510424	0.99
    3	Fast As a Shark	3	2	1	F. Baltes, S. Kaufman, U. Dirkscneider & W. Hoffman	230619	3990994	0.99
    */
    ================================== Ai Message ==================================
    Tool Calls:
      sql_db_query_checker (call_G64yYm6R6UauiVPCXJZMA49b)
     Call ID: call_G64yYm6R6UauiVPCXJZMA49b
      Args:
        query: SELECT Genre.Name, AVG(Track.Milliseconds) AS AverageLength FROM Track INNER JOIN Genre ON Track.GenreId = Genre.GenreId GROUP BY Genre.Name ORDER BY AverageLength DESC LIMIT 5;
    ================================= Tool Message =================================
    Name: sql_db_query_checker

    SELECT Genre.Name, AVG(Track.Milliseconds) AS AverageLength FROM Track INNER JOIN Genre ON Track.GenreId = Genre.GenreId GROUP BY Genre.Name ORDER BY AverageLength DESC LIMIT 5;
    ================================== Ai Message ==================================
    Tool Calls:
      sql_db_query (call_AnO3SrhD0ODJBxh6dHMwvHwZ)
     Call ID: call_AnO3SrhD0ODJBxh6dHMwvHwZ
      Args:
        query: SELECT Genre.Name, AVG(Track.Milliseconds) AS AverageLength FROM Track INNER JOIN Genre ON Track.GenreId = Genre.GenreId GROUP BY Genre.Name ORDER BY AverageLength DESC LIMIT 5;
    ================================= Tool Message =================================
    Name: sql_db_query

    [('Sci Fi & Fantasy', 2911783.0384615385), ('Science Fiction', 2625549.076923077), ('Drama', 2575283.78125), ('TV Shows', 2145041.0215053763), ('Comedy', 1585263.705882353)]
    ================================== Ai Message ==================================

    On average, the genre with the longest tracks is "Sci Fi & Fantasy" with an average track length of approximately 2,911,783 milliseconds. This is followed by "Science Fiction," "Drama," "TV Shows," and "Comedy."
    ```

    에이전트가 쿼리를 올바르게 작성하고, 확인하고, 실행해 최종 응답의 근거로 삼았습니다.

6. **(선택) Studio 사용하기**

    [Studio](https://docs.langchain.com/langsmith/studio)는 메모리와 함께 "클라이언트 측" 루프를 제공하므로, 이를 채팅 인터페이스로 실행해 데이터베이스를 쿼리할 수 있습니다. "데이터베이스의 스키마를 알려 줘"나 "상위 고객 5명의 청구서를 보여 줘" 같은 질문을 할 수 있습니다. 생성된 SQL 명령과 결과 출력이 표시됩니다. 시작하는 방법의 자세한 내용은 아래에 있습니다.

    ??? note "Studio에서 에이전트 실행하기"

        앞에서 언급한 패키지 외에도 다음이 필요합니다.

        ```shell
        pip install -U langgraph-cli[inmem]>=0.4.0
        ```

        실행할 디렉터리에 다음 내용이 있는 `langgraph.json` 파일이 필요합니다.

        ```json
        {
          "dependencies": ["."],
          "graphs": {
              "agent": "./sql_agent.py:agent",
              "graph": "./sql_agent_langgraph.py:graph"
          },
          "env": ".env"
        }
        ```

        `sql_agent.py` 파일을 만들고 다음을 넣습니다.

        ```python
        # sql_agent.py for studio
        import pathlib
        import sqlite3

        import requests
        from langchain.agents import create_agent
        from langchain.chat_models import init_chat_model
        from langchain.tools import tool

        # Initialize an LLM
        model = init_chat_model("openai:gpt-6.1-sol")

        # Get the database, store it locally
        url = "https://storage.googleapis.com/benchmarks-artifacts/chinook/Chinook.db"
        local_path = pathlib.Path("Chinook.db")

        if local_path.exists():
            print(f"{local_path} already exists, skipping download.")
        else:
            response = requests.get(url, timeout=60)
            if response.status_code == 200:
                local_path.write_bytes(response.content)
                print(f"File downloaded and saved as {local_path}")
            else:
                print(f"Failed to download the file. Status code: {response.status_code}")

        # Below are minimal tools for demonstration purposes.

        @tool
        def sql_db_list_tables() -> str:
            """Input is an empty string, output is a comma-separated list of tables in the database."""
            con = sqlite3.connect("Chinook.db")
            try:
                cursor = con.cursor()
                cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
                tables = [row[0] for row in cursor.fetchall() if not row[0].startswith("sqlite_")]
                return ", ".join(tables)
            finally:
                con.close()

        @tool
        def sql_db_schema(table_names: str) -> str:
            """Input to this tool is a comma-separated list of tables, output is the schema and sample rows for those tables.
            Be sure that the tables actually exist by calling sql_db_list_tables first!
            Example Input: table1, table2, table3
            """
            con = sqlite3.connect("Chinook.db")
            try:
                cursor = con.cursor()
                cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
                valid_tables = {row[0] for row in cursor.fetchall() if not row[0].startswith("sqlite_")}
                results = []
                for table in table_names.split(","):
                    table = table.strip()
                    if table not in valid_tables:
                        results.append(f"Error: table_names {{{table!r}}} not found in database")
                        continue
                    cursor.execute("SELECT sql FROM sqlite_master WHERE type='table' AND name=?;", (table,))
                    schema_row = cursor.fetchone()
                    if schema_row:
                        results.append(schema_row[0])
                        try:
                            quoted_table = '"' + table.replace('"', '""') + '"'
                            cursor.execute(f"SELECT * FROM {quoted_table} LIMIT 3;")
                            rows = cursor.fetchall()
                            if rows:
                                col_names = [description[0] for description in cursor.description]
                                results.append(
                                    f"/*\n3 rows from {table} table:\n"
                                    + "\t".join(col_names)
                                    + "\n"
                                    + "\n".join("\t".join(str(x) for x in row) for row in rows)
                                    + "\n*/"
                                )
                        except Exception as e:
                            results.append(f"Error fetching sample rows: {e}")
                return "\n\n".join(results)
            finally:
                con.close()

        @tool
        def sql_db_query(query: str) -> str:
            """Input to this tool is a detailed and correct SQL query, output is a result from the database.
            If the query is not correct, an error message will be returned.
            If an error is returned, rewrite the query, check the query, and try again.
            If you encounter an issue with Unknown column 'xxxx' in 'field list', use sql_db_schema to query the correct table fields.
            """
            con = sqlite3.connect("Chinook.db")
            try:
                cursor = con.cursor()
                cursor.execute(query)
                res = cursor.fetchall()
                return str(res)
            except Exception as e:
                return f"Error: {e}"
            finally:
                con.close()

        @tool
        def sql_db_query_checker(query: str) -> str:
            """Use this tool to double check if your query is correct before executing it.
            Always use this tool before executing a query with sql_db_query!
            """
            trigger_prompt = f"""{query}
        Double check the sqlite query above for common mistakes, including:
        - Using NOT IN with NULL values
        - Using UNION when UNION ALL should have been used
        - Using BETWEEN for exclusive ranges
        - Data type mismatch in predicates
        - Properly quoting identifiers
        - Using the correct number of arguments for functions
        - Casting to the correct data type
        - Using the proper columns for joins

        If there are any of the above mistakes, rewrite the query. If there are no mistakes, just reproduce the original query.

        Output the final SQL query only.

        SQL Query: """

            response = model.invoke(trigger_prompt)
            return response.text.strip()

        tools = [sql_db_list_tables, sql_db_schema, sql_db_query, sql_db_query_checker]

        # Use a distinct loop variable so it does not shadow the `tool` decorator.
        for t in tools:
            print(f"{t.name}: {t.description}\n")

        # Use create_agent
        system_prompt = """
        You are an agent designed to interact with a SQL database.
        Given an input question, create a syntactically correct {dialect} query to run,
        then look at the results of the query and return the answer. Unless the user
        specifies a specific number of examples they wish to obtain, always limit your
        query to at most {top_k} results.

        You can order the results by a relevant column to return the most interesting
        examples in the database. Never query for all the columns from a specific table,
        only ask for the relevant columns given the question.

        You MUST double check your query before executing it. If you get an error while
        executing a query, rewrite the query and try again.

        DO NOT make any DML statements (INSERT, UPDATE, DELETE, DROP etc.) to the
        database.

        To start you should ALWAYS look at the tables in the database to see what you
        can query. Do NOT skip this step.

        Then you should query the schema of the most relevant tables.
        """.format(
            dialect="sqlite",
            top_k=5,
        )

        agent = create_agent(
            model,
            tools,
            system_prompt=system_prompt,
        )
        ```

        - **[예제 트레이스 보기](https://smith.langchain.com/public/ba53fab6-cf60-407d-99c6-a80e3fd2ba3a/r)**

            이 예제의 공개 LangSmith 실행을 엽니다.

7. **휴먼 인 더 루프 검토 구현하기**

    에이전트의 SQL 쿼리가 실행되기 전에 의도하지 않은 작업이나 비효율이 있는지 확인하는 것이 신중한 방법일 수 있습니다.

    LangChain 에이전트는 에이전트 도구 호출에 감독을 추가하는 내장 [휴먼 인 더 루프 미들웨어](human-in-the-loop.md)를 지원합니다. `sql_db_query` 도구를 호출할 때 사람의 검토를 위해 일시 정지하도록 에이전트를 설정합니다.

    ```python hl_lines="2 3 9 10 11 12 13 14 15"
    from langchain.agents import create_agent
    from langchain.agents.middleware import HumanInTheLoopMiddleware
    from langgraph.checkpoint.memory import InMemorySaver

    agent = create_agent(
        model,
        tools,
        system_prompt=system_prompt,
        middleware=[
            HumanInTheLoopMiddleware(
                interrupt_on={"sql_db_query": True},
                description_prefix="Tool execution pending approval",
            ),
        ],
        checkpointer=InMemorySaver(),
    )
    ```

    - **[예제 트레이스 보기](https://smith.langchain.com/public/3321ab9d-d516-4257-ac11-5178df6f0ffe/r)**

        이 예제의 공개 LangSmith 실행을 엽니다.

    !!! note

        실행을 일시 정지하고 재개할 수 있도록 에이전트에 [체크포인터](short-term-memory.md)를 추가했습니다. 이에 대한 자세한 내용과 사용할 수 있는 미들웨어 설정은 [휴먼 인 더 루프 안내서](human-in-the-loop.md)를 참고하세요.

    이제 에이전트를 실행하면 `sql_db_query` 도구를 실행하기 전에 검토를 위해 일시 정지합니다.

    ```python hl_lines="2 6 10 11 12 13 14"
    question = "Which genre on average has the longest tracks?"
    config = {"configurable": {"thread_id": "1"}}

    for step in agent.stream(
        {"messages": [{"role": "user", "content": question}]},
        config,
        stream_mode="values",
        version="v2",
    ):
        if step["interrupts"]:
            print("INTERRUPTED:")
            interrupt = step["interrupts"][0]
            for request in interrupt.value["action_requests"]:
                print(request["description"])
        else:
            step["data"]["messages"][-1].pretty_print()
    ```

    - **[예제 트레이스 보기](https://smith.langchain.com/public/5a25369a-e236-48c3-9bf5-63bce1308cef/r)**

        이 예제의 공개 LangSmith 실행을 엽니다.

    ```
    ...

    INTERRUPTED:
    Tool execution pending approval

    Tool: sql_db_query
    Args: {'query': 'SELECT g.Name AS Genre, AVG(t.Milliseconds) AS AvgTrackLength FROM Track t JOIN Genre g ON t.GenreId = g.GenreId GROUP BY g.Name ORDER BY AvgTrackLength DESC LIMIT 1;'}
    ```

    [Command](https://docs.langchain.com/oss/python/langgraph/graph-api-send-command#combine-control-flow-and-state-updates-with-command)를 사용해 실행을 재개할 수 있습니다. 여기서는 쿼리를 수락합니다.

    ```python hl_lines="1 4"
    from langgraph.types import Command

    for step in agent.stream(
        Command(resume={"decisions": [{"type": "approve"}]}),
        config,
        stream_mode="values",
        version="v2",
    ):
        if step["interrupts"]:
            print("INTERRUPTED:")
            interrupt = step["interrupts"][0]
            for request in interrupt.value["action_requests"]:
                print(request["description"])
        else:
            step["data"]["messages"][-1].pretty_print()
    ```

    - **[예제 트레이스 보기](https://smith.langchain.com/public/d88ed5e5-b304-45be-9024-01a59803dd12/r)**

        이 예제의 공개 LangSmith 실행을 엽니다.

    ```
    ================================== Ai Message ==================================
    Tool Calls:
      sql_db_query (call_7oz86Epg7lYRqi9rQHbZPS1U)
     Call ID: call_7oz86Epg7lYRqi9rQHbZPS1U
      Args:
        query: SELECT Genre.Name, AVG(Track.Milliseconds) AS AvgDuration FROM Track JOIN Genre ON Track.GenreId = Genre.GenreId GROUP BY Genre.Name ORDER BY AvgDuration DESC LIMIT 5;
    ================================= Tool Message =================================
    Name: sql_db_query

    [('Sci Fi & Fantasy', 2911783.0384615385), ('Science Fiction', 2625549.076923077), ('Drama', 2575283.78125), ('TV Shows', 2145041.0215053763), ('Comedy', 1585263.705882353)]
    ================================== Ai Message ==================================

    The genre with the longest average track length is "Sci Fi & Fantasy" with an average duration of about 2,911,783 milliseconds, followed by "Science Fiction" and "Drama."
    ```

    자세한 내용은 [휴먼 인 더 루프 안내서](human-in-the-loop.md)를 참고하세요.

## 다음 단계

더 깊이 사용자 지정하려면 LangGraph 프리미티브를 직접 사용해 SQL 에이전트를 구현하는 [이 튜토리얼](https://docs.langchain.com/oss/python/langgraph/sql-agent)을 참고하세요.
