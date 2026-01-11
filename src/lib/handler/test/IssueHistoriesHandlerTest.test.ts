import ICollaborationsService from "@/lib/definitions/interfaces/ICollaborationsService";
import IIssueHistoriesService from "@/lib/definitions/interfaces/IIssueHistoriesService";
import IIssuesService from "@/lib/definitions/interfaces/IIssuesService";
import IProjectsService from "@/lib/definitions/interfaces/IProjectsService";
import { generateCursorPaginationData } from "@/lib/utils/dataUtils";
import IssueHistoriesHandler from "../IssueHistoriesHandler";
import {
  IssueHistoriesCursorOutput,
  IssueHistoriesOutput,
} from "@/lib/definitions/types/issueHistoriesType";
import { ProjectOutput } from "@/lib/definitions/types/projectsType";
import { IssueOutput } from "@/lib/definitions/types/issuesType";
import {
  AuthorizationError,
  NotFoundError,
} from "@/lib/exceptions/customErrorClass";

jest.mock("@/lib/utils/dataUtils", () => ({
  generateCursorPaginationData: jest.fn(),
}));

const mockGenerateCursorPaginationData =
  generateCursorPaginationData as jest.Mock;

describe("IssueHistoriesHandler", () => {
  let mockIssuesService: jest.Mocked<IIssuesService>;
  let mockIssueHistoriesService: jest.Mocked<IIssueHistoriesService>;
  let mockProjectsService: jest.Mocked<IProjectsService>;
  let mockCollaborationsService: jest.Mocked<ICollaborationsService>;
  let handler: IssueHistoriesHandler;

  beforeEach(() => {
    mockIssuesService = {
      getIssueById: jest.fn(),
    } as unknown as jest.Mocked<IIssuesService>;

    mockIssueHistoriesService = {
      getIssueHistories: jest.fn(),
    } as unknown as jest.Mocked<IIssueHistoriesService>;

    mockProjectsService = {
      verifyProjectOwner: jest.fn(),
    } as unknown as jest.Mocked<IProjectsService>;

    mockCollaborationsService = {
      verifyCollaboration: jest.fn(),
    } as unknown as jest.Mocked<ICollaborationsService>;

    handler = new IssueHistoriesHandler(
      mockIssueHistoriesService,
      mockIssuesService,
      mockProjectsService,
      mockCollaborationsService
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("handleGetIssueHistories", () => {
    const userId = 1;
    const issueId = 1;
    const projectId = 1;

    it("should return IssueHistoriesCursorOutput without cursor", async () => {
      //  Arrange
      const data1: IssueOutput[] = [
        {
          id: 1,
          created_at: new Date().toDateString(),
          description: "description",
          priority: "high",
          project_id: 1,
          status: "closed",
          title: "title",
          user_id: userId,
          user_name: "john",
        },
      ];
      const data2: IssueHistoriesOutput[] = [
        {
          id: 1,
          created_at: new Date().toDateString(),
          name: "john",
          type: "add_issue",
        },
      ];

      const expectedResult: IssueHistoriesCursorOutput = {
        data: data2,
        pagination: { hasMore: true, nextCursor: null },
      };

      (mockIssuesService.getIssueById as jest.Mock).mockResolvedValue(data1);
      (
        mockIssueHistoriesService.getIssueHistories as jest.Mock
      ).mockResolvedValue(data2);

      mockGenerateCursorPaginationData.mockReturnValue({
        data: data2,
        hasMore: true,
        nextCursor: null,
      });

      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue([
        {},
      ] as ProjectOutput[]);
      (
        mockCollaborationsService.verifyCollaboration as jest.Mock
      ).mockResolvedValue([{}] as { id: number }[]);

      //  Act
      const result = await handler.handleGetIssueHistories(
        issueId,
        userId,
        undefined
      );

      // Assert
      expect(mockIssuesService.getIssueById).toHaveBeenCalledWith(issueId);
      expect(mockProjectsService.verifyProjectOwner).toHaveBeenCalledWith(
        projectId,
        userId
      );
      expect(
        mockCollaborationsService.verifyCollaboration
      ).toHaveBeenCalledWith(projectId, userId);
      expect(mockIssueHistoriesService.getIssueHistories).toHaveBeenCalledWith(
        issueId,
        undefined
      );
      expect(mockGenerateCursorPaginationData).toHaveBeenCalled();
      expect(result).toStrictEqual(expectedResult);
    });

    it("should return IssueHistoriesCursorOutput with cursor", async () => {
      //  Arrange
      const data1: IssueOutput[] = [
        {
          id: 1,
          created_at: new Date().toDateString(),
          description: "description",
          priority: "high",
          project_id: 1,
          status: "closed",
          title: "title",
          user_id: userId,
          user_name: "john",
        },
      ];
      const data2: IssueHistoriesOutput[] = [
        {
          id: 1,
          created_at: new Date().toDateString(),
          name: "john",
          type: "add_issue",
        },
      ];

      const expectedResult: IssueHistoriesCursorOutput = {
        data: data2,
        pagination: { hasMore: true, nextCursor: 89 },
      };

      (mockIssuesService.getIssueById as jest.Mock).mockResolvedValue(data1);
      (
        mockIssueHistoriesService.getIssueHistories as jest.Mock
      ).mockResolvedValue(data2);

      mockGenerateCursorPaginationData.mockReturnValue({
        data: data2,
        hasMore: true,
        nextCursor: 89,
      });

      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue([
        {},
      ] as ProjectOutput[]);
      (
        mockCollaborationsService.verifyCollaboration as jest.Mock
      ).mockResolvedValue([{}] as { id: number }[]);

      //  Act
      const result = await handler.handleGetIssueHistories(issueId, userId, 99);

      // Assert
      expect(mockIssuesService.getIssueById).toHaveBeenCalledWith(issueId);
      expect(mockProjectsService.verifyProjectOwner).toHaveBeenCalledWith(
        projectId,
        userId
      );
      expect(
        mockCollaborationsService.verifyCollaboration
      ).toHaveBeenCalledWith(projectId, userId);
      expect(mockIssueHistoriesService.getIssueHistories).toHaveBeenCalledWith(
        issueId,
        99
      );
      expect(mockGenerateCursorPaginationData).toHaveBeenCalled();
      expect(result).toStrictEqual(expectedResult);
    });

    it("should throw NotFoundError when issue is invalid", async () => {
      //  Arrange
      (mockIssuesService.getIssueById as jest.Mock).mockResolvedValue([]);

      //  Act and Assert
      await expect(
        handler.handleGetIssueHistories(issueId, userId, 99)
      ).rejects.toThrow(NotFoundError);

      // Assert
      expect(mockIssuesService.getIssueById).toHaveBeenCalledWith(issueId);
      expect(mockProjectsService.verifyProjectOwner).not.toHaveBeenCalled();
      expect(
        mockCollaborationsService.verifyCollaboration
      ).not.toHaveBeenCalled();
      expect(
        mockIssueHistoriesService.getIssueHistories
      ).not.toHaveBeenCalled();
      expect(mockGenerateCursorPaginationData).not.toHaveBeenCalled();
    });

    it("should throw AuthorizationError when permission is invalid", async () => {
      //  Arrange
      const data1: IssueOutput[] = [
        {
          id: 1,
          created_at: new Date().toDateString(),
          description: "description",
          priority: "high",
          project_id: 1,
          status: "closed",
          title: "title",
          user_id: userId,
          user_name: "john",
        },
      ];

      (mockIssuesService.getIssueById as jest.Mock).mockResolvedValue(data1);

      (mockProjectsService.verifyProjectOwner as jest.Mock).mockResolvedValue(
        [] as ProjectOutput[]
      );
      (
        mockCollaborationsService.verifyCollaboration as jest.Mock
      ).mockResolvedValue([] as { id: number }[]);

      //  Act and Assert
      await expect(
        handler.handleGetIssueHistories(issueId, userId, 99)
      ).rejects.toThrow(AuthorizationError);

      // Assert
      expect(mockIssuesService.getIssueById).toHaveBeenCalledWith(issueId);
      expect(mockProjectsService.verifyProjectOwner).toHaveBeenCalledWith(
        projectId,
        userId
      );
      expect(
        mockCollaborationsService.verifyCollaboration
      ).toHaveBeenCalledWith(projectId, userId);
      expect(
        mockIssueHistoriesService.getIssueHistories
      ).not.toHaveBeenCalled();
      expect(mockGenerateCursorPaginationData).not.toHaveBeenCalled();
    });
  });
});
