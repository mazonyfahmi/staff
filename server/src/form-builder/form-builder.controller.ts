import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Param,
    Body,
    UseGuards,
    ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { FormBuilderService } from './form-builder.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from '../admin/admin.guard';
import {
    CreateVersionDto,
    UpdateVersionDto,
    CreateStepDto,
    UpdateStepDto,
    CreateFieldDto,
    UpdateFieldDto,
    CreateOptionDto,
    UpdateOptionDto,
    ReorderItemsDto,
} from './dto';

@ApiTags('Form Builder')
@Controller('api/admin')
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth('JWT-auth')
export class FormBuilderController {
    constructor(private readonly formBuilderService: FormBuilderService) { }

    // ============================================================
    // FORM & VERSIONS
    // ============================================================

    @Get('services/:serviceId/form')
    @ApiOperation({ summary: 'Get service form with versions list' })
    async getForm(@Param('serviceId', ParseUUIDPipe) serviceId: string) {
        return this.formBuilderService.getOrCreateForm(serviceId);
    }

    @Get('services/:serviceId/form/versions')
    @ApiOperation({ summary: 'Get all versions for a service form' })
    async getVersions(@Param('serviceId', ParseUUIDPipe) serviceId: string) {
        return this.formBuilderService.getVersions(serviceId);
    }

    @Post('services/:serviceId/form/versions')
    @ApiOperation({ summary: 'Create new form version (optionally clone from published)' })
    async createVersion(
        @Param('serviceId', ParseUUIDPipe) serviceId: string,
        @Body() dto: CreateVersionDto,
    ) {
        return this.formBuilderService.createVersion(serviceId, dto);
    }

    @Get('form-versions/:versionId')
    @ApiOperation({ summary: 'Get form version with all steps and fields' })
    async getVersion(@Param('versionId', ParseUUIDPipe) versionId: string) {
        return this.formBuilderService.getVersion(versionId);
    }

    @Put('form-versions/:versionId')
    @ApiOperation({ summary: 'Update version metadata (draft only)' })
    async updateVersion(
        @Param('versionId', ParseUUIDPipe) versionId: string,
        @Body() dto: UpdateVersionDto,
    ) {
        return this.formBuilderService.updateVersion(versionId, dto);
    }

    @Post('form-versions/:versionId/publish')
    @ApiOperation({ summary: 'Publish a draft version' })
    @ApiResponse({ status: 200, description: 'Version published successfully' })
    @ApiResponse({ status: 400, description: 'Validation failed or not a draft' })
    async publishVersion(@Param('versionId', ParseUUIDPipe) versionId: string) {
        return this.formBuilderService.publishVersion(versionId);
    }

    @Delete('form-versions/:versionId')
    @ApiOperation({ summary: 'Delete a draft version' })
    async deleteVersion(@Param('versionId', ParseUUIDPipe) versionId: string) {
        return this.formBuilderService.deleteVersion(versionId);
    }

    // ============================================================
    // STEPS
    // ============================================================

    @Post('form-versions/:versionId/steps')
    @ApiOperation({ summary: 'Add a step to a draft version' })
    async addStep(
        @Param('versionId', ParseUUIDPipe) versionId: string,
        @Body() dto: CreateStepDto,
    ) {
        return this.formBuilderService.addStep(versionId, dto);
    }

    @Put('form-steps/:stepId')
    @ApiOperation({ summary: 'Update a step' })
    async updateStep(
        @Param('stepId', ParseUUIDPipe) stepId: string,
        @Body() dto: UpdateStepDto,
    ) {
        return this.formBuilderService.updateStep(stepId, dto);
    }

    @Delete('form-steps/:stepId')
    @ApiOperation({ summary: 'Delete a step' })
    async deleteStep(@Param('stepId', ParseUUIDPipe) stepId: string) {
        return this.formBuilderService.deleteStep(stepId);
    }

    @Put('form-versions/:versionId/steps/reorder')
    @ApiOperation({ summary: 'Reorder steps in a version' })
    async reorderSteps(
        @Param('versionId', ParseUUIDPipe) versionId: string,
        @Body() dto: ReorderItemsDto,
    ) {
        return this.formBuilderService.reorderSteps(versionId, dto.orderedIds);
    }

    // ============================================================
    // FIELDS
    // ============================================================

    @Post('form-steps/:stepId/fields')
    @ApiOperation({ summary: 'Add a field to a step' })
    async addField(
        @Param('stepId', ParseUUIDPipe) stepId: string,
        @Body() dto: CreateFieldDto,
    ) {
        return this.formBuilderService.addField(stepId, dto);
    }

    @Put('form-fields/:fieldId')
    @ApiOperation({ summary: 'Update a field' })
    async updateField(
        @Param('fieldId', ParseUUIDPipe) fieldId: string,
        @Body() dto: UpdateFieldDto,
    ) {
        return this.formBuilderService.updateField(fieldId, dto);
    }

    @Delete('form-fields/:fieldId')
    @ApiOperation({ summary: 'Delete a field' })
    async deleteField(@Param('fieldId', ParseUUIDPipe) fieldId: string) {
        return this.formBuilderService.deleteField(fieldId);
    }

    @Put('form-steps/:stepId/fields/reorder')
    @ApiOperation({ summary: 'Reorder fields in a step' })
    async reorderFields(
        @Param('stepId', ParseUUIDPipe) stepId: string,
        @Body() dto: ReorderItemsDto,
    ) {
        return this.formBuilderService.reorderFields(stepId, dto.orderedIds);
    }

    // ============================================================
    // OPTIONS
    // ============================================================

    @Post('form-fields/:fieldId/options')
    @ApiOperation({ summary: 'Add an option to a select/radio field' })
    async addOption(
        @Param('fieldId', ParseUUIDPipe) fieldId: string,
        @Body() dto: CreateOptionDto,
    ) {
        return this.formBuilderService.addOption(fieldId, dto);
    }

    @Put('form-options/:optionId')
    @ApiOperation({ summary: 'Update an option' })
    async updateOption(
        @Param('optionId', ParseUUIDPipe) optionId: string,
        @Body() dto: UpdateOptionDto,
    ) {
        return this.formBuilderService.updateOption(optionId, dto);
    }

    @Delete('form-options/:optionId')
    @ApiOperation({ summary: 'Delete an option' })
    async deleteOption(@Param('optionId', ParseUUIDPipe) optionId: string) {
        return this.formBuilderService.deleteOption(optionId);
    }
}

// ============================================================
// PUBLIC CONTROLLER (for mobile/web)
// ============================================================

@ApiTags('Services Form (Public)')
@Controller('api/services')
export class PublicFormController {
    constructor(private readonly formBuilderService: FormBuilderService) { }

    @Get(':serviceId/form')
    @ApiOperation({ summary: 'Get published form for a service' })
    @ApiResponse({ status: 200, description: 'Published form structure' })
    @ApiResponse({ status: 404, description: 'No published form' })
    async getPublishedForm(@Param('serviceId', ParseUUIDPipe) serviceId: string) {
        return this.formBuilderService.getPublishedForm(serviceId);
    }
}
