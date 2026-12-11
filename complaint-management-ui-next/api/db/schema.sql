IF OBJECT_ID(N'dbo.Requests', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.Requests (
    RequestId NVARCHAR(80) NOT NULL PRIMARY KEY,
    FormDataJson NVARCHAR(MAX) NOT NULL,
    Reopened BIT NOT NULL CONSTRAINT DF_Requests_Reopened DEFAULT (0),
    CreatedAt DATETIME2(3) NOT NULL CONSTRAINT DF_Requests_CreatedAt DEFAULT (SYSUTCDATETIME()),
    UpdatedAt DATETIME2(3) NOT NULL CONSTRAINT DF_Requests_UpdatedAt DEFAULT (SYSUTCDATETIME())
  );
END;

IF OBJECT_ID(N'dbo.HelpDeskTickets', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.HelpDeskTickets (
    TicketId NVARCHAR(80) NOT NULL PRIMARY KEY,
    FormDataJson NVARCHAR(MAX) NOT NULL,
    RequesterJson NVARCHAR(MAX) NOT NULL,
    CreatedAt DATETIME2(3) NOT NULL CONSTRAINT DF_HelpDeskTickets_CreatedAt DEFAULT (SYSUTCDATETIME())
  );
END;

IF OBJECT_ID(N'dbo.MasterOptionSets', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.MasterOptionSets (
    MasterKey NVARCHAR(200) NOT NULL,
    ParentOption NVARCHAR(200) NOT NULL,
    OptionsJson NVARCHAR(MAX) NOT NULL,
    UpdatedAt DATETIME2(3) NOT NULL CONSTRAINT DF_MasterOptionSets_UpdatedAt DEFAULT (SYSUTCDATETIME()),
    CONSTRAINT PK_MasterOptionSets PRIMARY KEY (MasterKey, ParentOption)
  );
END;

IF OBJECT_ID(N'dbo.RequestIdSequences', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.RequestIdSequences (
    FinancialYear CHAR(7) NOT NULL,
    RequestType CHAR(1) NOT NULL,
    LastNumber INT NOT NULL,
    CONSTRAINT PK_RequestIdSequences PRIMARY KEY (FinancialYear, RequestType),
    CONSTRAINT CK_RequestIdSequences_Type CHECK (RequestType IN ('1', '2'))
  );
END;
